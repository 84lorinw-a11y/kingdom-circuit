import json
from datetime import datetime, timezone
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import coordinated_schedule as planner
import covered_publication as cover


class CoveredPublicationTests(unittest.TestCase):
    day = '2026-12-15'
    now = datetime(2026, 12, 15, 15, tzinfo=timezone.utc)

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.git('init', '-q', '-b', 'main')
        self.git('config', 'user.name', 'Test')
        self.git('config', 'user.email', 'test@example.test')
        self.git('remote', 'add', 'origin', '.')
        self.trigger = self.commit({cover.WORKFLOW: 'original workflow'})
        self.push = self.commit({'config/manual-events.json': 'a newly approved show'})
        self.checkout = self.commit({'daily-publication-status.json': '{}'})
        self.source = self.commit({'event-history.json': 'saved data', 'run-status.json': 'saved'})
        self.url = self.commit({cover.URL_STATE: 'ledger for this release'})
        self.stages = dict.fromkeys(cover.AUDITED, 'success')
        self.receipt = dict(runId='123', attempt='1', mode='dates', catalogDay=self.day,
                            savedSourceSha=self.source, checkedOutSha=self.checkout,
                            publishedUrlStateBlob=self.git('rev-parse', 'HEAD:' + cover.URL_STATE),
                            stages=self.stages, conclusion='success')
        self.deployed = dict(run_id=123, stages=self.stages, conclusion='success', head_sha=self.trigger)
        self.write_receipts()
        self.release = f'{self.source}-123-1'
        self.fetch = patch.object(cover, 'live_manifest', return_value={'releaseId': self.release, 'asOf': self.day}).start()
        self.addCleanup(patch.stopall)

    def git(self, *args):
        return subprocess.check_output(['git', *args], cwd=self.root, stderr=subprocess.PIPE, text=True).strip()

    def commit(self, files):
        for name, value in files.items():
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(value)
        self.git('add', '.')
        self.git('commit', '-q', '--allow-empty', '-m', 'test')
        return self.git('rev-parse', 'HEAD')

    def write_receipts(self):
        state = {'schemaVersion': 1, 'scheduled': {}, 'latest': self.receipt}
        return self.commit({planner.STATE: json.dumps(state), 'live-deploy-status.json': json.dumps(self.deployed)})

    def claim(self, **changes):
        options = dict(root=self.root, event='push', schedule='', requested='', message='Update show',
                       run_id='456', attempt='1', now=self.now, push_sha=self.push)
        return planner.claim(**(options | changes))

    def test_live_push_skips_without_writing_receipts_or_contacting_collectors(self):
        before = (self.root / planner.STATE).read_bytes()
        for sha in (self.trigger, self.push, self.checkout):
            r = self.claim(push_sha=sha)
            self.assertEqual((r['run'], r['claim_required']), ('false', 'false'))
            self.assertIn(self.release, r['reason'])
        self.assertEqual(before, (self.root / planner.STATE).read_bytes())

    def test_newer_show_and_unpublished_trigger_still_run(self):
        later = self.commit({'config/manual-events.json': 'more shows'})
        self.assertEqual(self.claim()['run'], 'true')
        self.assertEqual(self.claim(push_sha=later)['run'], 'true')
        self.fetch.assert_not_called()

    def test_different_url_ledger_requires_new_publication(self):
        self.commit({cover.URL_STATE: 'separate editorial change'})
        self.assertEqual(self.claim()['run'], 'true')
        self.fetch.assert_not_called()

    def test_stale_live_identity_date_or_fetch_error_runs_normally(self):
        for key, value in [('releaseId', self.source + '-123-2'), ('asOf', '2026-12-14')]:
            with self.subTest(key=key):
                self.fetch.return_value = {'releaseId': self.release, 'asOf': self.day, key: value}
                self.assertEqual(self.claim()['run'], 'true')
        self.fetch.side_effect = OSError('offline')
        self.assertEqual(self.claim()['run'], 'true')

    def test_superseded_workflow_or_early_code_requires_its_own_run(self):
        workflow = self.commit({cover.WORKFLOW: 'new instructions', 'scripts/preflight.py': 'updated'})
        self.receipt['savedSourceSha'] = workflow
        self.write_receipts()
        self.assertEqual(self.claim()['run'], 'true')
        self.deployed['head_sha'] = workflow  # Same workflow, but old early scripts actually ran.
        self.write_receipts()
        self.assertEqual(self.claim()['run'], 'true')
        self.fetch.assert_not_called()

    def test_missing_proof_or_failed_build_never_skips(self):
        self.receipt.pop('checkedOutSha')
        self.write_receipts()
        self.assertEqual(self.claim()['run'], 'true')
        self.receipt['checkedOutSha'] = self.checkout
        self.deployed['run_id'] = 999
        self.write_receipts()
        self.assertEqual(self.claim()['run'], 'true')
        self.deployed['run_id'] = 123
        self.stages['build'] = 'failure'
        self.write_receipts()
        self.assertEqual(self.claim()['run'], 'true')
        self.fetch.assert_not_called()

    def test_unrelated_history_and_missing_origin_proceed(self):
        sibling = self.git('commit-tree', self.source + '^{tree}', '-m', 'unrelated')
        self.assertEqual(self.claim(push_sha=sibling)['run'], 'true')
        self.git('remote', 'remove', 'origin')
        self.assertEqual(self.claim()['run'], 'true')

    def test_origin_main_different_from_planned_head_proceeds(self):
        self.git('remote', 'set-url', 'origin', str(self.root / 'upstream.git'))
        self.git('init', '-q', '--bare', 'upstream.git')
        self.git('push', '-q', 'origin', self.trigger + ':refs/heads/main')
        self.assertEqual(self.claim()['run'], 'true')

    def test_full_push_schedule_manual_and_watchdog_never_use_this_shortcut(self):
        for kwargs in ({'message': 'do [full scan]'}, {'event': 'schedule', 'schedule': '17 4 * * *'},
                       {'event': 'workflow_dispatch', 'requested': 'dates'},
                       {'event': 'workflow_dispatch', 'requested': 'full', 'automatic_fallback': True,
                        'expected_day': self.day}):
            self.claim(**kwargs)
        self.fetch.assert_not_called()

    def test_record_persists_exact_checked_out_source_and_url_ledger_blob(self):
        env = dict(GITHUB_RUN_ID='456', GITHUB_REPOSITORY='owner/repo', GITHUB_SHA=self.trigger,
                   KC_MODE='dates', KC_DAY=self.day, KC_RESULT='success', KC_VERIFIED_CATALOG_DAY=self.day,
                   KC_CATALOG_DAY=self.day, KC_SOURCE_SAVE='success', KC_SOURCE_SHA=self.source,
                   KC_LIVE='success', KC_FRESHNESS='success', KC_BUILD='success', KC_DEPLOYMENT='success',
                   KC_CHECKED_OUT_SHA=self.checkout, KC_PUBLISHED_URL_STATE_BLOB=self.receipt['publishedUrlStateBlob'])
        planner.record(self.root, env, self.now)
        latest = planner.read_state(self.root)['latest']
        self.assertEqual(latest['checkedOutSha'], self.checkout)
        self.assertEqual(latest['publishedUrlStateBlob'], self.receipt['publishedUrlStateBlob'])
