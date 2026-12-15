"""Find ordinary pushes whose content and publication checks are already live."""
import json
from pathlib import Path
import re
import subprocess
from uuid import uuid4

from verify_live_publication import fetch, MANIFEST_LIMIT, parse_manifest


SHA = re.compile(r'[0-9a-f]{40}')
WORKFLOW = '.github/workflows/update-and-deploy.yml'
URL_STATE = 'config/url-continuity.json'
# Before the source save, the runner may have started from another main commit.
# These are publication data and artwork, not workflow, test or generator code.
RECONCILED_DATA = {
    'events.json', 'supplemental-events.json', 'config/manual-events.json',
    'event-history.json', 'run-status.json', 'coverage-gaps.json',
    'full-scan-status.json', 'full-scan-candidates.json', 'bandsintown-status.json',
    'bandsintown-candidates.json', 'artist-website-events.json', 'artist-website-status.json',
    'eventbrite-scan-status.json', 'eventbrite-scan-candidates.json',
}
AUDITED = ('source_save', 'build', 'deployment', 'live', 'freshness')


def git(root, *args):
    return subprocess.run(['git', *args], cwd=root, capture_output=True, check=True,
                          text=True, timeout=8).stdout.rstrip('\n')


def changed(root, start, end):
    return set(filter(None, git(root, 'diff', '--no-renames', '--name-only', '-z', start, end).split('\0')))


def live_manifest():
    url = 'https://kingdomcircuit.com/publication-manifest.json?covered_push=' + uuid4().hex
    response = fetch(url, 8, MANIFEST_LIMIT, capture_body=True)
    if response.get('error') or response.get('status') != 200:
        raise ValueError('Live release manifest unavailable')
    return parse_manifest(response['_body'])


def covered_push(root, push_sha, day, receipt):
    """Return the verified release ID or None. Missing evidence runs normal publication."""
    if not SHA.fullmatch(push_sha):
        return None
    try:
        deployed = json.loads((root / 'live-deploy-status.json').read_text())
        source = receipt['savedSourceSha']
        checkout = receipt['checkedOutSha']
        trigger = deployed['head_sha']
        if not all(isinstance(sha, str) and SHA.fullmatch(sha) for sha in (source, checkout, trigger)):
            return None
        run, attempt = str(receipt['runId']), str(receipt['attempt'])
        if (not re.fullmatch(r'[1-9][0-9]*', run) or not re.fullmatch(r'[1-9][0-9]*', attempt)
                or run != str(deployed['run_id']) or receipt['catalogDay'] != day
                or receipt['conclusion'] != 'success' or deployed['conclusion'] != 'success'
                or receipt['stages'] != deployed['stages']
                or any(receipt['stages'].get(stage) != 'success' for stage in AUDITED)):
            return None
        # Real ancestry is required for the trigger, the original job checkout,
        # the waiting push and the currently checked-out main. A rebase cannot
        # substitute a coincidentally similar tree from a different history.
        for first, last in ((trigger, source), (checkout, source), (push_sha, source), (source, 'HEAD')):
            git(root, 'merge-base', '--is-ancestor', first, last)
        git(root, 'diff', '--quiet', trigger, source, '--', WORKFLOW)
        for path in changed(root, checkout, source) - RECONCILED_DATA:
            if not (path.startswith('assets/') and Path(path).suffix.lower() in {'.webp', '.jpg', '.jpeg', '.png', '.avif'}):
                return None
        later = changed(root, source, 'HEAD') - {'daily-publication-status.json', 'live-deploy-status.json'}
        if later:
            if later != {URL_STATE} or git(root, 'rev-parse', 'HEAD:' + URL_STATE) != receipt.get('publishedUrlStateBlob'):
                return None
        manifest = live_manifest()
        release = f'{source}-{run}-{attempt}'
        if manifest['releaseId'] == release and manifest['asOf'] == day:
            head = git(root, 'rev-parse', 'HEAD')
            if git(root, 'ls-remote', '--refs', 'origin', 'refs/heads/main') == f'{head}\trefs/heads/main':
                return release
    except (OSError, UnicodeError, ValueError, KeyError, TypeError, AttributeError, subprocess.SubprocessError):
        pass
    return None
