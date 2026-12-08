"""Archive reuse preserves owner edits without recollecting or merging show facts."""
import copy
import json
from pathlib import Path
import shlex
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from scripts import publish_automation_changes as publication


NAME = 'event-history.json'
T0 = '2026-12-08T10:00:00Z'
T1 = '2026-12-08T11:00:00Z'
T2 = '2026-12-08T12:00:00Z'


def record(identity, title='Confirmed show'):
    return {'archiveKey': 'id:' + identity,
            'firstArchivedAt': T0, 'firstSeenOnCalendar': T0,
            'lastSeenOnCalendar': T0, 'calendarPresence': 'present',
            'removedFromCalendarAt': '', 'reappearedCount': 0,
            'observedOnOrAfterEventDate': False,
            'firstObservedOnOrAfterEventDate': '', 'dateState': 'upcoming',
            'observedInGitHistory': True, 'firstGitObservedAt': T0,
            'lastGitObservedAt': T0,
            'event': {'id': identity, 'title': title, 'startDate': '2099-12-08',
                      'city': 'Austin', 'state': 'TX', 'country': 'US'}}


def document(rows, timestamp=T0):
    return {'historyVersion': 2, 'updatedAt': timestamp, 'events': rows,
            'summary': {'totalArchived': len(rows),
                        'currentlyPresent': sum(r['calendarPresence'] == 'present' for r in rows),
                        'pastDated': sum(r['dateState'] == 'past' for r in rows),
                        'observedOnOrAfterEventDate': sum(r['observedOnOrAfterEventDate'] for r in rows),
                        'gitHistoryBackfilled': sum(r['observedInGitHistory'] for r in rows),
                        'gitSnapshotsScanned': 10}}


def encode(value):
    return (json.dumps(value, ensure_ascii=False) + '\n').encode('utf-8')


class HistoryReuseTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.work = Path(self.temp.name)

    def reuse(self, base, main, generated):
        path = self.work / NAME
        if main is None:
            path.unlink(missing_ok=True)
        else:
            path.write_bytes(main)
        publication.reuse_validated_files(self.work, {NAME: base}, {NAME: generated}, allowed_paths={NAME})
        return path.read_bytes() if path.exists() else None

    def merge(self, base, main, generated):
        return json.loads(self.reuse(*map(encode, (base, main, generated))))

    def test_independent_additions_owner_edits_and_collection_observations_survive(self):
        base = document([record('a'), record('b')])
        main, output = copy.deepcopy(base), copy.deepcopy(base)
        main['events'][0]['event']['title'] = 'Owner confirmed title'
        main['events'][0]['lastSeenOnCalendar'] = T1
        main['events'].append(record('owner-new'))
        main['updatedAt'] = T1
        output['events'][0]['lastSeenOnCalendar'] = T2
        output['events'][1]['event']['title'] = 'Collected distinct title'
        output['events'].append(record('collected-new'))
        output['updatedAt'] = T2
        result = self.merge(base, main, output)
        self.assertEqual(['a', 'b', 'owner-new', 'collected-new'], [r['event']['id'] for r in result['events']])
        self.assertEqual('Owner confirmed title', result['events'][0]['event']['title'])
        self.assertEqual(T2, result['events'][0]['lastSeenOnCalendar'])
        self.assertEqual('Collected distinct title', result['events'][1]['event']['title'])
        self.assertEqual(4, result['summary']['totalArchived'])

    def test_same_event_facts_are_never_field_merged(self):
        base = document([record('a')])
        main, output = copy.deepcopy(base), copy.deepcopy(base)
        main['events'][0]['event']['city'] = 'Owner confirmed Dallas'
        output['events'][0]['event']['title'] = 'Different collected title'
        with self.assertRaisesRegex(RuntimeError, 'conflict.*archive key id:a.*event'):
            self.merge(base, main, output)
        self.assertEqual(encode(main), (self.work / NAME).read_bytes())

    def test_independent_deletions_survive_and_delete_versus_heartbeat_fails_closed(self):
        base = document([record('a'), record('b')])
        main = document([record('b')], T1)
        output = copy.deepcopy(base)
        output['events'][1]['event']['title'] = 'Updated B'
        self.assertEqual(['b'], [r['event']['id'] for r in self.merge(base, main, output)['events']])
        output['events'][0]['lastSeenOnCalendar'] = T2
        with self.assertRaisesRegex(RuntimeError, 'conflict.*archive key id:a'):
            self.merge(base, main, output)
        self.assertEqual(encode(main), (self.work / NAME).read_bytes(), 'Never resurrect a deleted record')
        with self.assertRaisesRegex(RuntimeError, 'conflict.*archive key id:a'):
            self.merge(base, output, main)

    def test_new_same_identity_requires_identical_facts(self):
        empty = document([])
        main, output = document([record('a')], T1), document([record('a')], T2)
        output['events'][0]['firstArchivedAt'] = T2
        output['events'][0]['lastSeenOnCalendar'] = T2
        result = self.merge(empty, main, output)
        self.assertEqual(1, len(result['events']))
        self.assertEqual(T0, result['events'][0]['firstArchivedAt'])
        output['events'][0]['event']['title'] = 'Competing new identity'
        with self.assertRaisesRegex(RuntimeError, 'conflict.*event'):
            self.merge(empty, main, output)

    def test_timestamps_compare_instants_and_preserve_earliest_and_latest(self):
        base = document([record('a')])
        main, output = copy.deepcopy(base), copy.deepcopy(base)
        main['events'][0]['lastSeenOnCalendar'] = '2026-12-08T06:30:00-06:00'  # 12:30Z
        output['events'][0]['lastSeenOnCalendar'] = T2
        main['events'][0]['firstSeenOnCalendar'] = '2026-12-08T02:00:00-06:00'  # 08:00Z
        output['events'][0]['firstSeenOnCalendar'] = '2026-12-08T09:00:00Z'
        main['updatedAt'] = main['events'][0]['lastSeenOnCalendar']
        output['updatedAt'] = T2
        result = self.merge(base, main, output)
        self.assertEqual(main['updatedAt'], result['updatedAt'])
        self.assertEqual(main['events'][0]['lastSeenOnCalendar'], result['events'][0]['lastSeenOnCalendar'])
        self.assertEqual(main['events'][0]['firstSeenOnCalendar'], result['events'][0]['firstSeenOnCalendar'])

    def test_real_schema_date_only_first_seen_retains_its_precision(self):
        base = document([record('manual:qp-union-city-2026-11-08')])
        base['events'][0]['firstSeenOnCalendar'] = '2026-11-04'
        main, output = copy.deepcopy(base), copy.deepcopy(base)
        main['events'][0]['event']['title'] = 'Owner approved'
        output['events'][0]['lastSeenOnCalendar'] = T2
        result = self.merge(base, main, output)
        self.assertEqual('2026-11-04', result['events'][0]['firstSeenOnCalendar'])
        main['events'][0]['firstSeenOnCalendar'] = '2026-11-03'
        output['events'][0]['firstSeenOnCalendar'] = '2026-11-03T00:00:00-06:00'
        self.assertEqual('2026-11-03', self.merge(base, main, output)['events'][0]['firstSeenOnCalendar'])
        # Date-only support is intentionally restricted to the inherited
        # provider firstSeen date, not arbitrary naive archive timestamps.
        for field, value in [('lastSeenOnCalendar', '2026-12-08'),
                             ('firstSeenOnCalendar', '2026-11-04T10:00:00')]:
            malformed = copy.deepcopy(base)
            malformed['events'][0][field] = value
            with self.subTest(field=field), self.assertRaisesRegex(RuntimeError, 'Invalid event history'):
                self.merge(base, main, malformed)

    def test_concurrent_observation_reset_or_unknown_metadata_conflict_is_rejected(self):
        for target, field, before, current, generated in [
                ('record', 'lastSeenOnCalendar', T0, '', T2),
                ('record', 'firstSeenOnCalendar', T0, T1, '2026-12-08T09:00:00Z'),
                ('record', 'customEvidence', 'original', 'owner', 'collection'),
                ('event', 'typeSensitive', 0, True, 1),
                ('top', 'customPolicy', 'original', 'owner', 'collection'),
                ('summary', 'customCount', 1, 2, 3)]:
            base = document([record('a')])
            def section(doc):
                return {'record': doc['events'][0], 'event': doc['events'][0]['event'],
                        'top': doc, 'summary': doc['summary']}[target]
            section(base)[field] = before
            main, output = copy.deepcopy(base), copy.deepcopy(base)
            section(main)[field], section(output)[field] = current, generated
            with self.subTest(target=target, field=field), self.assertRaisesRegex(RuntimeError, 'conflict'):
                self.merge(base, main, output)

    def test_calendar_transition_remains_atomic(self):
        base = document([record('a')])
        main, output = copy.deepcopy(base), copy.deepcopy(base)
        main['events'][0].update(calendarPresence='absent', removedFromCalendarAt=T1)
        output['events'][0]['reappearedCount'] = 1
        with self.assertRaisesRegex(RuntimeError, 'conflict.*calendar transition'):
            self.merge(base, main, output)

    def test_counts_are_recomputed_and_largest_scan_is_not_summed(self):
        base = document([record('a')])
        main, output = copy.deepcopy(base), copy.deepcopy(base)
        absent = record('b')
        absent.update(calendarPresence='absent', removedFromCalendarAt=T1, dateState='past',
                      observedOnOrAfterEventDate=True, firstObservedOnOrAfterEventDate=T1)
        main['events'].append(absent)
        output['events'].append(record('c'))
        main['summary']['gitSnapshotsScanned'] = 12
        output['summary']['gitSnapshotsScanned'] = 11
        self.assertEqual({'totalArchived': 3, 'currentlyPresent': 2, 'pastDated': 1,
                          'observedOnOrAfterEventDate': 1, 'gitHistoryBackfilled': 3,
                          'gitSnapshotsScanned': 12}, self.merge(base, main, output)['summary'])

    def test_unchanged_output_and_identical_convergence_preserve_current_bytes(self):
        base = document([record('a')])
        main = copy.deepcopy(base)
        main['events'][0]['event']['title'] = 'Owner'
        current = json.dumps(main, sort_keys=True, indent=4).encode()
        self.assertEqual(current, self.reuse(encode(base), current, encode(base)))
        self.assertEqual(current, self.reuse(encode(base), current, current))

    def test_invalid_history_and_absent_file_never_become_empty_archive(self):
        base = document([record('a')])
        invalid_documents = [[], {}, dict(base, historyVersion=True), dict(base, historyVersion=3),
                             dict(base, events=[record('a'), record('a')]),
                             dict(base, events=[{'archiveKey': 'a', 'event': []}]),
                             dict(base, updatedAt='2026-12-08T10:00:00'),
                             dict(base, summary=[])]
        malformed = [encode(doc) for doc in invalid_documents] + [
            b'{broken', b'{"historyVersion":2,"historyVersion":2,"events":[]}',
            b'{"historyVersion":2,"events":[],"nested":{"x":NaN}}']
        for bad in malformed:
            for values in [(bad, encode(base), encode(base)), (encode(base), bad, encode(base)),
                           (encode(base), encode(base), bad), (bad, bad, bad)]:
                with self.subTest(bad=bad[:70]), self.assertRaisesRegex(RuntimeError, 'Invalid event history'):
                    self.reuse(*values)
        changed = copy.deepcopy(base)
        changed['events'][0]['event']['title'] = 'Changed'
        for values in [(encode(base), None, encode(changed)), (encode(base), encode(changed), None)]:
            with self.assertRaisesRegex(RuntimeError, 'conflict'):
                self.reuse(*values)

    def test_all_conflicts_are_found_before_any_file_write(self):
        base = document([record('a')])
        main, output = copy.deepcopy(base), copy.deepcopy(base)
        main['events'][0]['event']['title'] = 'Owner'
        output['events'][0]['event']['title'] = 'Collection'
        (self.work / NAME).write_bytes(encode(main))
        (self.work / 'notes.txt').write_bytes(b'original')
        with self.assertRaisesRegex(RuntimeError, 'conflict'):
            publication.reuse_validated_files(self.work,
                {'notes.txt': b'original', NAME: encode(base)},
                {'notes.txt': b'changed', NAME: encode(output)}, allowed_paths={'notes.txt', NAME})
        self.assertEqual(b'original', (self.work / 'notes.txt').read_bytes())
        self.assertEqual(encode(main), (self.work / NAME).read_bytes())


class HistoryGitRaceTests(unittest.TestCase):
    def test_real_git_race_validates_combined_history_without_recollection(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            remote, owner, bot = [root / name for name in ('remote.git', 'owner', 'bot')]
            subprocess.run(['git', 'init', '--bare', '--initial-branch=main', str(remote)], check=True, capture_output=True)
            subprocess.run(['git', 'clone', str(remote), str(owner)], check=True, capture_output=True)
            git = publication.git
            git(owner, 'config', 'user.name', 'Fixture owner')
            git(owner, 'config', 'user.email', 'fixture@example.test')
            base = document([record('a')])
            (owner / NAME).write_bytes(encode(base))
            (owner / 'events.json').write_text('[]\n')
            (owner / 'offline.py').write_text(
                'import json,sys\nfrom pathlib import Path\n'
                "d=json.loads(Path('event-history.json').read_text())\n"
                "assert d['summary']['totalArchived']==2\n"
                "assert d['events'][0]['event']['title']=='Owner approved'\n"
                "assert d['events'][0]['lastSeenOnCalendar']=='2026-12-08T12:00:00Z'\n"
                "with Path(sys.argv[1]).open('a') as f: f.write('checked\\n')\n")
            git(owner, 'add', '.')
            git(owner, 'commit', '-m', 'Archive fixture')
            git(owner, 'push', 'origin', 'main')
            subprocess.run(['git', 'clone', str(remote), str(bot)], check=True, capture_output=True)
            output = copy.deepcopy(base)
            output['updatedAt'] = T2
            output['events'][0]['lastSeenOnCalendar'] = T2
            output['events'].append(record('collected-new'))
            output['summary']['totalArchived'] = 2
            (bot / NAME).write_bytes(encode(output))
            trace = root / 'offline-checks.txt'

            def owner_race(attempt, _work):
                if attempt == 0:
                    changed = copy.deepcopy(base)
                    changed['updatedAt'] = T1
                    changed['events'][0]['event']['title'] = 'Owner approved'
                    changed['events'][0]['lastSeenOnCalendar'] = T1
                    (owner / NAME).write_bytes(encode(changed))
                    git(owner, 'add', NAME)
                    git(owner, 'commit', '-m', 'Owner confirmed show while scan completed')
                    git(owner, 'push', 'origin', 'main')

            original_head = git(bot, 'rev-parse', 'HEAD').stdout
            with patch.object(publication.time, 'sleep'):
                result = publication.publish(bot, [NAME],
                    [shlex.join([sys.executable, 'offline.py', str(trace)])], 'Save validated archive',
                    reuse_validated_output=True, before_push=owner_race)
            self.assertEqual('checked\n', trace.read_text(), 'Only offline validation replays once')
            saved = json.loads(git(remote, 'show', result + ':' + NAME).stdout)
            self.assertEqual(2, len(saved['events']))
            self.assertEqual('Owner approved', saved['events'][0]['event']['title'])
            self.assertEqual(original_head, git(bot, 'rev-parse', 'HEAD').stdout)
            self.assertEqual(encode(output), (bot / NAME).read_bytes())


if __name__ == '__main__':
    unittest.main()
