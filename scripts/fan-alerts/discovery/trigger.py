"""Sync only a verified and still-current production release; no site deployment permissions."""
from base64 import b64decode
from datetime import datetime
from json import dumps, loads
import os
import re
from time import sleep
from pathlib import Path
import subprocess
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener
from uuid import uuid4
from zoneinfo import ZoneInfo


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


HTTP = build_opener(NoRedirect)
ORIGINS = {'https://alerts.kingdomcircuit.com', 'https://kingdom-circuit-fan-alerts.84lorinw.workers.dev'}


def request(url, *, token=None, payload=None):
    headers = {'User-Agent': 'Kingdom-Circuit-Fan-Alerts/1.0', 'Cache-Control': 'no-cache'}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    if payload is not None:
        headers['Content-Type'] = 'application/json'
    message = Request(url, data=dumps(payload).encode() if payload is not None else None, headers=headers)
    with HTTP.open(message, timeout=90) as response:
        return loads(response.read())


def github_file(name):
    repo = os.environ['GITHUB_REPOSITORY']
    doc = request(f'https://api.github.com/repos/{repo}/contents/{name}?ref=main', token=os.environ['GH_TOKEN'])
    return loads(b64decode(doc['content']))


def verified_release(manifest, publication, deploy, expected_run, day):
    release = manifest['releaseId']
    if not re.fullmatch(r'[a-f0-9]{40}-\d+-\d+', release):
        raise ValueError('Live manifest has an invalid release ID')
    sha, run, attempt = release.split('-')
    if expected_run and str(expected_run) != run:
        return None  # A publication has already superseded this trigger, or this run skipped publication.
    if manifest['asOf'] != day:
        raise ValueError('Published calendar is stale')
    result = publication['latest']
    required = ('source_save', 'build', 'deployment', 'live', 'freshness')
    if (str(result.get('runId')) != run or str(result.get('attempt')) != attempt
            or result.get('savedSourceSha') != sha or result.get('catalogDay') != day
            or result.get('conclusion') != 'success' or str(deploy.get('run_id')) != run
            or deploy.get('conclusion') != 'success'
            or not all(result['stages'].get(s) == deploy['stages'].get(s) == 'success' for s in required)):
        raise ValueError('Live release and publication receipts do not agree')
    return release


def run():
    origin = os.environ['FAN_ALERTS_ORIGIN'].rstrip('/')
    token = os.environ['ALERTS_SYNC_SECRET']
    if origin not in ORIGINS or not token:
        raise ValueError('Configure the approved alerts origin and sync credential')
    # Later reruns of a superseded publication cannot deliver older concert data.
    def current_release():
        manifest = request(f'https://kingdomcircuit.com/publication-manifest.json?alerts={uuid4().hex}')
        return verified_release(manifest, github_file('daily-publication-status.json'), github_file('live-deploy-status.json'),
                                os.getenv('PUBLICATION_RUN_ID'), datetime.now(ZoneInfo('America/Los_Angeles')).date().isoformat())
    for attempt in range(3):
        try:
            previous = request(origin + '/api/alerts/status', payload={}, token=token)['releaseId']
            release = current_release()
            if release is None:
                print('Skipped a superseded or nonpublishing run.')
                return
            if previous == release:
                print('Already synced:', release)
                return
            normalizer = Path(__file__).with_name('snapshot.mjs')
            snapshot = loads(subprocess.check_output(['node', str(normalizer), release], timeout=75))
            if current_release() != release:
                raise ValueError('Superseded during catalog preparation')
            report = request(origin + '/api/alerts/sync', payload={'releaseId': release, 'snapshot': snapshot,
                             'previousRelease': previous}, token=token)
            if report.get('releaseId') != release:
                raise ValueError('Alerts service did not confirm the expected live release')
            print('Verified catalog synced:', release)
            return
        except (HTTPError, URLError, ValueError, subprocess.SubprocessError) as error:
            if attempt == 2 or isinstance(error, HTTPError) and error.code in (400,401,403,404):
                raise
            sleep(10 * (attempt + 1))


if __name__ == '__main__':
    run()
