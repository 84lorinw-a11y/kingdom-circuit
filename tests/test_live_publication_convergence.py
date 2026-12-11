"""Deterministic propagation and budget checks; no network or real sleeps."""
from argparse import Namespace
import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from urllib.parse import urlsplit


SCRIPT = Path(__file__).resolve().parents[1] / 'scripts' / 'verify_live_publication.py'
SPEC = importlib.util.spec_from_file_location('publication_convergence_audit', SCRIPT)
AUDIT = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(AUDIT)


def manifest(files, release='expected-release'):
    return {'schemaVersion': 1, 'releaseId': release, 'asOf': '2026-12-11',
            'files': {path: {'status': status, 'size': len(body),
                             'sha256': hashlib.sha256(body).hexdigest()}
                      for path, (status, body) in files.items()}}


class Clock:
    now = 0.0

    def monotonic(self):
        return self.now

    def sleep(self, seconds):
        self.now += seconds


class ConvergenceTests(unittest.TestCase):
    def run_audit(self, files, routes, *, manifests=None, **options):
        expected = manifest(files)
        clock = Clock()
        calls = []
        routes = {**routes, AUDIT.MANIFEST_PATH: [
            (200, json.dumps(value).encode()) for value in (manifests or [expected])]}

        def fake_fetch(url, timeout, byte_limit, capture_body=False):
            path = urlsplit(url).path
            calls.append({'path': path, 'url': url, 'timeout': timeout,
                          'byteLimit': byte_limit, 'at': clock.now})
            response = routes[path]
            if isinstance(response, list):
                response = response.pop(0) if len(response) > 1 else response[0]
            status, body, *extra = response
            delay = extra[0] if extra else 0
            clock.sleep(min(timeout, delay))
            result = {'requestUrl': url, 'finalUrl': url, 'status': status, 'bytes': len(body),
                      'sha256': hashlib.sha256(body).hexdigest(), 'elapsedSeconds': min(timeout, delay)}
            if delay >= timeout:
                result.update(error='TimeoutError: request timeout', bytes=0)
            elif len(body) > byte_limit:
                result.update(error='ValueError: Response exceeds byte limit', bytes=0)
            elif capture_body:
                result['_body'] = body
            return result

        with tempfile.TemporaryDirectory() as directory:
            local = Path(directory) / 'manifest.json'
            local.write_text(json.dumps(expected))
            args = Namespace(base_url='https://example.test', manifest=local,
                             max_duration=1800, attempts=1, release_attempts=1,
                             retry_delay=0, release_delay=0, timeout=20, workers=1,
                             max_response_bytes=32 * 1024 * 1024, settle_duration=660,
                             settle_delay=30, settle_max_requests=256,
                             settle_max_bytes=128 * 1024 * 1024)
            for key, value in options.items():
                setattr(args, key, value)
            with patch.object(AUDIT, 'fetch', side_effect=fake_fetch), \
                    patch.object(AUDIT.time, 'monotonic', side_effect=clock.monotonic), \
                    patch.object(AUDIT.time, 'sleep', side_effect=clock.sleep):
                report = AUDIT.Auditor(args).run()
        return report, calls, clock.now

    def test_stale_file_converges_after_ten_minute_edge_cache_without_recrawling_good_files(self):
        files = {'/': (200, b'New home'), '/about-us/': (200, b'About'),
                 '/assets/picture.webp': (200, b'Picture')}
        # One initial response plus 20 failed 30-second rounds reaches 600s;
        # the next response succeeds at 630s, within the 660-second window.
        routes = {**files, '/': [(200, b'Previous home')] * 21 + [files['/']]}
        report, calls, elapsed = self.run_audit(files, routes)
        self.assertEqual('pass', report['status'], report)
        self.assertEqual(630, elapsed)
        self.assertEqual(21, report['summary']['convergenceRequests'])
        self.assertEqual(1, report['summary']['convergenceRecovered'])
        self.assertEqual(3, report['summary']['filesChecked'])
        self.assertEqual(3, report['summary']['passed'])
        self.assertEqual(1, sum(row['path'] == '/about-us/' for row in calls))
        self.assertEqual(1, sum(row['path'].endswith('.webp') for row in calls))
        self.assertEqual(len(calls), len({row['url'] for row in calls}))
        self.assertTrue(all('publication-audit=' in row['url'] for row in calls))
        self.assertEqual(len(calls), report['summary']['requests'])
        self.assertEqual(21, report['summary']['retries'])
        checks = report['manifestChecks'] + report['rounds'][0]['results']
        self.assertEqual(sum(attempt['bytes'] for row in checks for attempt in row['attempts']),
                         report['summary']['bytesRead'])
        home = next(row for row in report['rounds'][0]['results'] if row['path'] == '/')
        self.assertEqual(list(range(1, 23)), [attempt['attempt'] for attempt in home['attempts']])
        self.assertNotIn('error', home)

    def test_persistent_wrong_digest_and_404_stay_failed_with_bounded_requests(self):
        files = {'/': (200, b'Correct'), '/missing/': (200, b'Expected')}
        routes = {'/': (200, b'Wrong!!'), '/missing/': (404, b'Expected')}
        report, calls, elapsed = self.run_audit(files, routes, settle_duration=95)
        self.assertEqual('fail', report['status'])
        self.assertEqual(2, report['summary']['failed'])
        self.assertEqual(6, report['summary']['convergenceRequests'])
        self.assertLessEqual(elapsed, 95)
        self.assertIn('window exhausted', ' '.join(report['errors']))
        rows = report['rounds'][0]['results']
        self.assertIn('sha256', rows[0]['error'])
        self.assertIn('HTTP 404; expected 200', rows[1]['error'])
        self.assertEqual(len(calls), report['summary']['requests'])

    def test_another_release_before_or_during_retry_is_never_accepted(self):
        files = {'/': (200, b'Expected')}
        expected = manifest(files)
        # Change at the first post-crawl guard, before a retry, or after it.
        for changed_at in (1, 2, 3):
            with self.subTest(changed_at=changed_at):
                changed = manifest(files, release='unrelated-later-release')
                report, calls, _ = self.run_audit(files,
                    {'/': [(200, b'Old'), files['/']]},
                    manifests=[expected] * changed_at + [changed])
                self.assertEqual('fail', report['status'])
                self.assertEqual('expected-release', report['releaseId'])
                self.assertEqual(0, report['restartCount'])
                self.assertIn('unrelated-later-release', ' '.join(report['errors']))
                self.assertEqual(1 if changed_at <= 2 else 2,
                                 sum(row['path'] == '/' for row in calls))

    def test_changed_manifest_with_same_release_id_also_fails(self):
        files = {'/': (200, b'Expected')}
        expected = manifest(files)
        changed = manifest({'/': (200, b'Different content')})
        report, _, _ = self.run_audit(files, {'/': [(200, b'Old'), files['/']]},
                                    manifests=[expected, expected, changed])
        self.assertEqual('fail', report['status'])
        self.assertIn('does not match', ' '.join(report['errors']))

    def test_request_and_byte_budgets_bound_extra_traffic(self):
        files = {'/': (200, b'Expected')}
        for options, max_requests in [({'settle_max_requests': 2}, 2),
                                      ({'settle_max_bytes': 16}, 2)]:
            with self.subTest(options=options):
                report, _, _ = self.run_audit(files, {'/': (200, b'Wrong!!!')}, **options)
                self.assertEqual('fail', report['status'])
                self.assertLessEqual(report['summary']['convergenceRequests'], max_requests)
                self.assertIn('budget exhausted', ' '.join(report['errors']))

    def test_overall_deadline_caps_propagation_and_request_timeout(self):
        files = {'/': (200, b'Expected')}
        report, calls, elapsed = self.run_audit(files,
            {'/': [(200, b'Old'), (200, b'Expected', 100)]}, max_duration=35)
        self.assertEqual('fail', report['status'])
        self.assertEqual(35, elapsed)
        retry = [row for row in calls if row['path'] == '/'][1]
        self.assertEqual(5, retry['timeout'])
        self.assertIn('deadline', ' '.join(report['errors']).lower())
        self.assertTrue(all(row['at'] < 35 for row in calls))

    def test_passing_release_needs_no_convergence_requests_or_sleep(self):
        files = {'/': (200, b'Expected')}
        report, calls, elapsed = self.run_audit(files, files)
        self.assertEqual('pass', report['status'])
        self.assertEqual(0, elapsed)
        self.assertEqual(0, report['summary']['convergenceRequests'])
        self.assertEqual(3, len(calls))


if __name__ == '__main__':
    unittest.main()
