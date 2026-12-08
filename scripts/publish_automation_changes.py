#!/usr/bin/env python3
"""Publish validated bot output without rebasing conflicting generated JSON.

On a push race, replay the named operation in an isolated worktree of latest
main. Never force-push, choose one side of a conflict, or reset a user's checkout.
The caller supplies the complete reviewed output allowlist and replay commands.
Validated-output reuse is an opt-in alternative: carry only the already checked
file delta onto latest main, reject competing edits to the same record in the
three known event feeds or version-2 history (or the same file elsewhere), and use the supplied
replay commands for offline normalization and validation only.
"""
from __future__ import annotations
import argparse
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import shlex
import subprocess
import tempfile
import time
try:
    from .canadian_event_guard import read_events, retention_errors, today_cutoff
except ImportError:
    from canadian_event_guard import read_events, retention_errors, today_cutoff


def git(root, *args, check=True):
    return subprocess.run(['git', '-C', str(root), *args], check=check, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def committed_file(root, revision, name):
    """Read original bytes, distinguishing an absent path from a Git failure."""
    entry = git(root, 'ls-tree', revision, '--', name).stdout
    if not entry:
        return None
    mode, kind, object_and_path = entry.split(' ', 2)
    if mode not in {'100644', '100755'} or kind != 'blob':
        raise RuntimeError(f'Validated publication requires a regular file: {name}')
    object_id = object_and_path.split('\t', 1)[0]
    return subprocess.run(['git', '-C', str(root), 'cat-file', 'blob', object_id],
                          check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout


def working_file(root, name):
    path = root / name
    if path.is_symlink() or (path.exists() and not path.is_file()):
        raise RuntimeError(f'Validated publication requires a regular file: {name}')
    return path.read_bytes() if path.exists() else None


RECORD_MERGE_FEEDS = frozenset({'events.json', 'supplemental-events.json', 'artist-website-events.json'})
MISSING_RECORD = object()


def strict_json(content):
    def unique_object(pairs):
        value = {}
        for key, item in pairs:
            if key in value:
                raise ValueError(f'Duplicate JSON key: {key}')
            value[key] = item
        return value

    def invalid_constant(value):
        raise ValueError(f'Invalid JSON number: {value}')

    value = json.loads(content.decode('utf-8'), object_pairs_hook=unique_object,
                       parse_constant=invalid_constant)
    # Also reject floating-point overflow (e.g. 1e999), not just NaN literals.
    json.dumps(value, allow_nan=False)
    return value


def event_feed_records(content, name):
    """Read unambiguous event identities and type-sensitive record values."""
    if content is None:
        return None  # An absent file is not an empty feed.
    try:
        rows = strict_json(content)
        if not isinstance(rows, list):
            raise ValueError('Expected an array of event objects')
        records, identities = {}, {}
        for row in rows:
            if not isinstance(row, dict):
                raise ValueError('Expected an event object')
            identity = row.get('id')
            if not isinstance(identity, str) or not identity.strip():
                raise ValueError('Every event requires a nonempty string id')
            if identity in records:
                raise ValueError(f'Duplicate event id: {identity}')
            records[identity] = row
            # JSON spelling distinguishes bool/int/float, unlike Python equality.
            identities[identity] = json.dumps(row, sort_keys=True, ensure_ascii=False, allow_nan=False)
        return records, identities
    except (ValueError, TypeError, UnicodeError) as exc:
        raise RuntimeError(f'Invalid event feed for validated reuse: {name}: {exc}') from exc


def merge_event_records(name, original, current, output, current_bytes):
    """Merge independent whole records, never individual facts within a row."""
    base_rows, base_values = original
    main_rows, main_values = current
    out_rows, out_values = output
    merged = {}
    conflicts = []
    # Main keeps its ordering; newly accepted output IDs follow in output order.
    for identity in dict.fromkeys([*main_rows, *out_rows, *base_rows]):
        base = base_values.get(identity, MISSING_RECORD)
        main = main_values.get(identity, MISSING_RECORD)
        generated = out_values.get(identity, MISSING_RECORD)
        if generated == base or generated == main:
            chosen = main_rows.get(identity, MISSING_RECORD)
        elif main == base:
            chosen = out_rows.get(identity, MISSING_RECORD)
        else:
            conflicts.append(identity)
            continue
        if chosen is not MISSING_RECORD:
            merged[identity] = chosen
    if conflicts:
        raise RuntimeError(f'Validated output conflicts with newer main changes: {name}: event ids {sorted(conflicts)}')
    if list(merged) == list(main_rows) and all(
            json.dumps(row, sort_keys=True, ensure_ascii=False, allow_nan=False) == main_values[identity]
            for identity, row in merged.items()):
        return current_bytes
    return (json.dumps(list(merged.values()), indent=2, ensure_ascii=False, allow_nan=False) + '\n').encode('utf-8')


def json_identity(value):
    return (MISSING_RECORD if value is MISSING_RECORD else
            json.dumps(value, sort_keys=True, ensure_ascii=False, allow_nan=False))


def choose_three_way(base, main, output, context):
    """Choose a whole value without treating JSON bool/int/float as identical."""
    before, current, generated = map(json_identity, (base, main, output))
    if generated == before or generated == current:
        return main
    if current == before:
        return output
    raise RuntimeError(f'Validated output conflicts with newer main changes: {context}')


def archive_timestamp(value, *, allow_date=False):
    if not isinstance(value, str) or not value:
        raise ValueError('Expected a nonempty archive timestamp')
    parsed = datetime.fromisoformat(value.replace('Z', '+00:00'))
    if parsed.tzinfo is None or parsed.utcoffset() is None:
        # firstSeenOnCalendar inherits a provider's date-only firstSeen. The
        # archiver compares these as UTC midnight; keep the original precision.
        if allow_date and value == parsed.date().isoformat():
            return parsed.replace(tzinfo=timezone.utc)
        raise ValueError('Archive timestamps must include a timezone')
    return parsed


def observation_three_way(base, main, output, context, *, earliest=False, allow_date=False):
    """Combine concurrent monotonic observations, never clear/reset evidence."""
    try:
        return choose_three_way(base, main, output, context)
    except RuntimeError:
        try:
            def parse(value):
                return archive_timestamp(value, allow_date=allow_date)
            current, generated = parse(main), parse(output)
            if base is not MISSING_RECORD and base != '':
                before = parse(base)
                if (earliest and (current > before or generated > before)) or (
                        not earliest and (current < before or generated < before)):
                    raise ValueError('An observation moved backwards')
            return (min if earliest else max)((main, output), key=parse)
        except (ValueError, TypeError):
            raise RuntimeError(f'Validated output conflicts with newer main changes: {context}') from None


def history_records(content, name):
    if content is None:
        return None
    try:
        document = strict_json(content)
        if not isinstance(document, dict) or type(document.get('historyVersion')) is not int or document['historyVersion'] != 2:
            raise ValueError('Expected a version-2 history object')
        if not isinstance(document.get('events'), list) or not isinstance(document.get('summary', {}), dict):
            raise ValueError('Expected history events array and summary object')
        if 'updatedAt' in document:
            archive_timestamp(document['updatedAt'])
        records = {}
        for row in document['events']:
            if not isinstance(row, dict) or not isinstance(row.get('event'), dict):
                raise ValueError('Expected archive records with an event object')
            identity = row.get('archiveKey')
            if not isinstance(identity, str) or not identity.strip() or identity in records:
                raise ValueError('Archive keys must be nonempty unique strings')
            for field in ('firstArchivedAt', 'firstSeenOnCalendar', 'lastSeenOnCalendar',
                          'removedFromCalendarAt', 'firstObservedOnOrAfterEventDate',
                          'firstGitObservedAt', 'lastGitObservedAt'):
                if field in row and row[field] != '':
                    archive_timestamp(row[field], allow_date=field == 'firstSeenOnCalendar')
            for field in ('observedOnOrAfterEventDate', 'observedInGitHistory'):
                if field in row and type(row[field]) is not bool:
                    raise ValueError(f'{field} must be boolean')
            if 'reappearedCount' in row and (type(row['reappearedCount']) is not int or row['reappearedCount'] < 0):
                raise ValueError('reappearedCount must be a nonnegative integer')
            if 'calendarPresence' in row and row['calendarPresence'] not in {'present', 'absent'}:
                raise ValueError('Unknown calendarPresence')
            if 'dateState' in row and row['dateState'] not in {'past', 'today', 'upcoming', 'unknown'}:
                raise ValueError('Unknown dateState')
            records[identity] = row
        return document, records
    except (ValueError, TypeError, UnicodeError) as exc:
        raise RuntimeError(f'Invalid event history for validated reuse: {name}: {exc}') from exc


def merge_history_record(base, main, output, context):
    """Facts stay indivisible; only documented archive observations coalesce."""
    first = {'firstArchivedAt', 'firstSeenOnCalendar', 'firstObservedOnOrAfterEventDate', 'firstGitObservedAt'}
    last = {'lastSeenOnCalendar', 'lastGitObservedAt'}
    presence = {'calendarPresence', 'removedFromCalendarAt', 'reappearedCount'}
    result = {}
    # Presence and reappearance are a state transition, not independent fields.
    transition = choose_three_way(*[{key: row[key] for key in presence if key in row}
                                   for row in (base, main, output)], context + ': calendar transition')
    for field in dict.fromkeys([*main, *output, *base]):
        if field in presence:
            if field in transition:
                result[field] = transition[field]
            continue
        values = [row.get(field, MISSING_RECORD) for row in (base, main, output)]
        label = context + ': ' + field
        chosen = (observation_three_way(*values, label, earliest=field in first,
                                       allow_date=field == 'firstSeenOnCalendar')
                  if field in first | last else choose_three_way(*values, label))
        if chosen is not MISSING_RECORD:
            result[field] = chosen
    # A correction clearing an observation must not be combined with new proof
    # for that same observation into an internally contradictory record.
    for flag, dates in [('observedOnOrAfterEventDate', ('firstObservedOnOrAfterEventDate',)),
                        ('observedInGitHistory', ('firstGitObservedAt', 'lastGitObservedAt'))]:
        if result.get(flag) is False and any(result.get(field) for field in dates):
            raise RuntimeError(f'Validated output conflicts with newer main changes: {context}: {flag}')
    return result


def merge_event_history(name, original, current, output, current_bytes):
    base_doc, base_rows = original
    main_doc, main_rows = current
    out_doc, out_rows = output
    merged = {}
    for identity in dict.fromkeys([*main_rows, *out_rows, *base_rows]):
        versions = [rows.get(identity, MISSING_RECORD) for rows in (base_rows, main_rows, out_rows)]
        context = f'{name}: archive key {identity}'
        try:
            chosen = choose_three_way(*versions, context)
        except RuntimeError:
            # Deletion versus change is deliberately still a conflict. For
            # concurrent new records, facts must converge before metadata merges.
            if versions[1] is MISSING_RECORD or versions[2] is MISSING_RECORD:
                raise
            chosen = merge_history_record({} if versions[0] is MISSING_RECORD else versions[0],
                                          versions[1], versions[2], context)
        if chosen is not MISSING_RECORD:
            merged[identity] = chosen
    document = {}
    for key in dict.fromkeys([*main_doc, *out_doc, *base_doc]):
        if key in {'events', 'summary'}:
            continue
        versions = [doc.get(key, MISSING_RECORD) for doc in (base_doc, main_doc, out_doc)]
        chosen = (observation_three_way(*versions, name + ': updatedAt') if key == 'updatedAt'
                  else choose_three_way(*versions, name + ': ' + key))
        if chosen is not MISSING_RECORD:
            document[key] = chosen
    rows = list(merged.values())
    document['events'] = rows
    # These are derived counters, never competing show facts. Preserve unknown
    # summary metadata via ordinary conflict checks; don't silently discard it.
    derived = {
        'totalArchived': len(rows),
        'currentlyPresent': sum(row.get('calendarPresence') == 'present' for row in rows),
        'pastDated': sum(row.get('dateState') == 'past' for row in rows),
        'observedOnOrAfterEventDate': sum(bool(row.get('observedOnOrAfterEventDate')) for row in rows),
        'gitHistoryBackfilled': sum(bool(row.get('observedInGitHistory')) for row in rows),
    }
    summaries = [doc.get('summary', {}) for doc in (base_doc, main_doc, out_doc)]
    summary = {}
    for key in dict.fromkeys([*summaries[1], *summaries[2], *summaries[0]]):
        if key in derived:
            summary[key] = derived[key]
            continue
        versions = [value.get(key, MISSING_RECORD) for value in summaries]
        try:
            chosen = choose_three_way(*versions, name + ': summary.' + key)
        except RuntimeError:
            # Count of snapshots read by an individual archive pass. Retain the
            # greatest completed scan, not a sum claiming a union was performed.
            if key != 'gitSnapshotsScanned' or not all(type(v) is int and v >= 0 for v in versions):
                raise
            if min(versions[1:]) < versions[0]:
                raise
            chosen = max(versions)
        if chosen is not MISSING_RECORD:
            summary[key] = chosen
    summary.update(derived)
    document['summary'] = summary
    if json_identity(document) == json_identity(main_doc):
        return current_bytes
    return (json.dumps(document, indent=2, ensure_ascii=False, allow_nan=False) + '\n').encode('utf-8')


def reuse_validated_files(work, original, output, *, allowed_paths):
    """Plan every allowlisted update before writing; reject ambiguous feeds."""
    if set(original) != set(output) or set(output) - set(allowed_paths):
        raise RuntimeError('Validated reuse paths must match the caller output allowlist')
    updates = {}
    conflicts = []
    for name, content in output.items():
        current = working_file(work, name)
        feeds = ([event_feed_records(raw, name) for raw in (original[name], current, content)]
                 if name in RECORD_MERGE_FEEDS else None)
        history = ([history_records(raw, name) for raw in (original[name], current, content)]
                   if name == 'event-history.json' else None)
        if content == original[name]:
            continue  # An unchanged collection output must not undo newer main.
        if current == content:
            continue  # Independently accepted identical output has converged.
        if current != original[name]:
            if feeds is not None and all(feed is not None for feed in feeds):
                merged = merge_event_records(name, *feeds, current)
                if merged != current:
                    updates[name] = merged
            elif history is not None and all(version is not None for version in history):
                merged = merge_event_history(name, *history, current)
                if merged != current:
                    updates[name] = merged
            else:
                conflicts.append(name)
        else:
            updates[name] = content
    if conflicts:
        raise RuntimeError(f'Validated output conflicts with newer main changes: {sorted(conflicts)}')
    for name, content in updates.items():
        target = work / name
        if content is None:
            target.unlink()
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)


def validated_changed_paths(work):
    # Offline checks must not smuggle in staged changes or new unlisted files.
    tracked = git(work, 'diff', 'HEAD', '--name-only').stdout.splitlines()
    added = git(work, 'ls-files', '--others', '--exclude-standard').stdout.splitlines()
    return set([*tracked, *added])


def preserve_unchanged_coverage_report(work, baseline):
    """Suppress only a new timestamp on an otherwise identical JSON report.

    Called only in the isolated publication worktree after the allowlist and
    retention checks. Restoring the baseline bytes also avoids formatting churn;
    every non-timestamp JSON value must be unchanged, including its type.
    Invalid, absent, or newly created reports are left to the caller's validators.
    """
    target = work / 'coverage-gaps.json'
    if baseline is None or not target.is_file() or target.is_symlink():
        return False

    def unique_object(pairs):
        value = {}
        for key, item in pairs:
            if key in value:
                raise ValueError('Duplicate coverage report key')
            value[key] = item
        return value

    try:
        before, after = [json.loads(raw, object_pairs_hook=unique_object)
                         for raw in (baseline, target.read_bytes())]
        if not all(isinstance(report, dict) for report in (before, after)):
            return False
        for report in (before, after):
            stamp = report.get('generatedAt')
            if not isinstance(stamp, str) or datetime.fromisoformat(stamp.replace('Z', '+00:00')).tzinfo is None:
                return False
        if before['generatedAt'] == after['generatedAt']:
            return False
        content = [json.dumps({key: value for key, value in report.items() if key != 'generatedAt'},
                              sort_keys=True, ensure_ascii=False, allow_nan=False)
                   for report in (before, after)]
        if content[0] != content[1]:
            return False
    except (ValueError, TypeError, UnicodeDecodeError):
        return False
    target.write_bytes(baseline)
    return True


def publish(root, paths, commands, message, *, attempts=4, sync=False, before_push=None,
            reuse_validated_output=False):
    root = Path(root).resolve()
    if sync and os.environ.get('GITHUB_ACTIONS') != 'true':
        raise RuntimeError('Checkout synchronization is restricted to disposable GitHub Actions runners')
    if not commands:
        raise ValueError('A verified replay operation is required')
    allowed = set(paths)
    changed = (validated_changed_paths(root) if reuse_validated_output else
               set(git(root, 'diff', 'HEAD', '--name-only').stdout.splitlines()))
    if changed - allowed:
        raise RuntimeError(f'Unlisted tracked changes; refusing partial publication: {sorted(changed - allowed)}')
    snapshots = {p: (working_file(root, p) if reuse_validated_output else
                     (root / p).read_bytes() if (root / p).is_file() else None) for p in paths}
    original = git(root, 'rev-parse', 'HEAD').stdout.strip()
    original_files = ({p: committed_file(root, original, p) for p in paths}
                      if reuse_validated_output else {})
    for attempt in range(attempts):
        git(root, 'fetch', 'origin', 'main')
        latest = git(root, 'rev-parse', 'origin/main').stdout.strip()
        with tempfile.TemporaryDirectory(prefix='kc-bot-publish-') as tmp:
            work = Path(tmp) / 'work'
            git(root, 'worktree', 'add', '--detach', str(work), latest)
            try:
                canadian_baseline = read_events(work)
                coverage = work / 'coverage-gaps.json'
                coverage_baseline = (coverage.read_bytes() if 'coverage-gaps.json' in allowed
                                     and coverage.is_file() and not coverage.is_symlink() else None)
                if reuse_validated_output:
                    reuse_validated_files(work, original_files, snapshots, allowed_paths=allowed)
                    if latest != original or attempt:
                        print(f'Main changed; reusing validated output on {latest[:12]} '
                              f'with offline checks (attempt {attempt + 1}/{attempts})', flush=True)
                        for command in commands:
                            subprocess.run(shlex.split(command), cwd=work, check=True)
                elif latest == original and attempt == 0:
                    for name, content in snapshots.items():
                        target = work / name
                        if content is None:
                            if target.exists(): target.unlink()
                        else:
                            target.parent.mkdir(parents=True, exist_ok=True)
                            target.write_bytes(content)
                else:
                    print(f'Main changed; recomputing on {latest[:12]} (attempt {attempt + 1}/{attempts})', flush=True)
                    for command in commands:
                        subprocess.run(shlex.split(command), cwd=work, check=True)
                touched = (validated_changed_paths(work) if reuse_validated_output else
                           set(git(work, 'diff', '--name-only').stdout.splitlines()))
                if touched - allowed:
                    raise RuntimeError(f'Replay changed unlisted files: {sorted(touched - allowed)}')
                lost = retention_errors(canadian_baseline, read_events(work), today_cutoff())
                if lost:
                    raise RuntimeError('Canadian event preservation blocked publication:\n' + '\n'.join(lost))
                if 'coverage-gaps.json' in allowed and preserve_unchanged_coverage_report(work, coverage_baseline):
                    print('Coverage report content unchanged; preserving its prior generatedAt.', flush=True)
                existing = [p for p in paths if (work / p).exists() or git(work, 'ls-files', '--', p).stdout.strip()]
                git(work, 'add', '--', *existing)
                if git(work, 'diff', '--cached', '--quiet', check=False).returncode == 0:
                    sha = latest
                else:
                    git(work, '-c', 'user.name=kingdom-circuit-bot', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '-m', message)
                    sha = git(work, 'rev-parse', 'HEAD').stdout.strip()
                    if before_push: before_push(attempt, work)
                    result = git(work, 'push', 'origin', 'HEAD:main', check=False)
                    if result.returncode:
                        print(result.stderr, flush=True)
                        git(root, 'fetch', 'origin', 'main')
                        if git(root, 'rev-parse', 'origin/main').stdout.strip() == latest:
                            raise RuntimeError('Push failed without a competing commit; check access/network')
                        if attempt + 1 == attempts: raise RuntimeError('Main kept changing; validated output was not published')
                        time.sleep(min(attempt + 1, 3))
                        continue
                if sync:
                    # CI only: build exactly the successfully saved source, including
                    # concurrent owner changes. The caller's original edits are not
                    # discarded locally; this flag cannot run on a user's checkout.
                    git(root, 'restore', '--source', sha, '--staged', '--worktree', '--', '.')
                print(f'Validated automation source: {sha}', flush=True)
                return sha
            finally:
                # Worktree contains only this tool's temporary generated output.
                git(root, 'worktree', 'remove', '--force', str(work))
    raise RuntimeError('Publication did not complete')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--message', required=True)
    parser.add_argument('--replay', action='append', required=True)
    parser.add_argument('--reuse-validated-output', action='store_true', help=(
        'Reuse the validated original-to-output file delta after a push race; '
        'reject same-record conflicts in known event feeds and same-file conflicts elsewhere. '
        'In this mode --replay must contain only '
        'offline normalization/validation, never network collection.'))
    parser.add_argument('--sync-checkout', action='store_true')
    parser.add_argument('paths', nargs='+')
    args = parser.parse_args()
    sha = publish(Path.cwd(), args.paths, args.replay, args.message, sync=args.sync_checkout,
                  reuse_validated_output=args.reuse_validated_output)
    if os.environ.get('GITHUB_OUTPUT'):
        with Path(os.environ['GITHUB_OUTPUT']).open('a') as output:
            output.write(f'validated_source_sha={sha}\n')


if __name__ == '__main__':
    main()
