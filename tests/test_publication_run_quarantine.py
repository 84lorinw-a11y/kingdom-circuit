"""A reviewed zero-job ghost can never restart collection or rewrite receipts."""
import copy
from datetime import datetime
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import coordinated_schedule as schedule

RETIRED = '47900317483'
ENTRY = {
    'runId': RETIRED, 'headSha': '148aaf9b1b7d87ef36eb19dd899ebb0b5bd9b009',
    'createdAt': '2026-12-07T19:23:21Z', 'headBranch': 'main',
    'workflow': 'update-and-deploy.yml', 'runAttempt': 1,
    'reviewedAt': '2026-12-08T13:00:00Z', 'reason': 'Owner-reviewed zero-job ghost run',
}


class PublicationRunQuarantineTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.now = datetime.fromisoformat('2026-12-08T13:30:00+00:00')

    def policy(self, value=None):
        path = self.root / schedule.QUARANTINE
        path.parent.mkdir(exist_ok=True)
        path.write_text(json.dumps(value if value is not None else
                                   {'schemaVersion': 1, 'runs': [copy.deepcopy(ENTRY)]}))

    def claim(self, run=RETIRED, event='workflow_dispatch', mode='full',
              attempt='1', automatic=False, message=''):
        return schedule.claim(self.root, event, '17 4 * * *', mode, message,
                              run, attempt, self.now, automatic_fallback=automatic,
                              expected_day='2026-12-08' if automatic else '')

    def env(self, run=RETIRED, attempt='1'):
        return {'GITHUB_RUN_ID': run, 'GITHUB_RUN_ATTEMPT': attempt,
                'GITHUB_REPOSITORY': '84lorinw-a11y/kingdom-circuit',
                'KC_MODE': 'full', 'KC_DAY': '2026-12-08', 'KC_RESULT': 'success',
                'KC_COLLECTION': 'success', 'KC_SOURCE_SAVE': 'success',
                'KC_BUILD': 'success', 'KC_DEPLOYMENT': 'success',
                'KC_LIVE': 'success', 'KC_FRESHNESS': 'success',
                'KC_VERIFIED_CATALOG_DAY': '2026-12-08', 'KC_CATALOG_DAY': '2026-12-08'}

    def state_bytes(self):
        return {name: (self.root / name).read_bytes() if (self.root / name).exists() else None
                for name in (schedule.STATE, 'live-deploy-status.json')}

    def test_late_wakeup_skips_every_entrypoint_and_later_attempt_without_writes(self):
        self.policy()
        for attempt in ('1', '2'):
            for options in ({}, {'event': 'schedule'},
                            {'event': 'push', 'message': '[full scan]'},
                            {'event': 'push'}, {'automatic': True}):
                with self.subTest(attempt=attempt, options=options):
                    result = self.claim(attempt=attempt, **options)
                    self.assertEqual((result['run'], result['claim_required']), ('false', 'false'))
                    self.assertIn('quarantined', result['reason'])
                    self.assertEqual(self.state_bytes(),
                                     {schedule.STATE: None, 'live-deploy-status.json': None})

    def test_late_manual_override_cannot_change_existing_daily_or_live_receipts(self):
        self.policy()
        self.claim(run='47999999999')
        schedule.record(self.root, self.env(run='47999999999'), self.now)
        before = self.state_bytes()
        self.assertEqual(self.claim()['run'], 'false')
        self.assertEqual(before, self.state_bytes())

    def test_verify_and_record_refuse_retired_owner_even_if_claim_already_exists(self):
        self.claim()
        (self.root / 'live-deploy-status.json').write_text('{"run_id": 123}')
        self.policy()
        before = self.state_bytes()
        for attempt in ('1', '2'):
            with self.subTest(attempt=attempt):
                with self.assertRaisesRegex(ValueError, 'quarantined'):
                    schedule.verify_claim(self.root, self.env(attempt=attempt))
                with self.assertRaisesRegex(ValueError, 'quarantined'):
                    schedule.record(self.root, self.env(attempt=attempt), self.now)
        self.assertEqual(before, self.state_bytes())

    def test_unlisted_runs_keep_claim_checks_and_explicit_recovery_behavior(self):
        self.policy()
        self.assertEqual(self.claim(run='47999999999')['run'], 'true')
        schedule.verify_claim(self.root, self.env(run='47999999999'))
        schedule.record(self.root, self.env(run='47999999999'), self.now)
        before = (self.root / schedule.STATE).read_bytes()
        recovered = self.claim(run='48000000000')
        self.assertEqual((recovered['run'], recovered['claim_required']), ('true', 'false'))
        self.assertEqual(before, (self.root / schedule.STATE).read_bytes())
        schedule.record(self.root, self.env(run='48000000000'), self.now)
        self.assertEqual(schedule.read_state(self.root)['latest']['runId'], '48000000000')

    def test_missing_configuration_preserves_compatibility_and_matching_is_exact(self):
        self.assertEqual(self.claim(run='479003174830')['run'], 'true')
        self.policy()
        schedule.verify_claim(self.root, self.env(run='479003174830'))
        self.assertEqual(self.claim(run='479003174830')['run'], 'true')

    def test_malformed_policy_fails_closed_before_any_claim_or_receipt_changes(self):
        self.claim(run='47999999999')
        schedule.record(self.root, self.env(run='47999999999'), self.now)
        before = self.state_bytes()
        bad = [[], {'schemaVersion': 2, 'runs': []}, {'schemaVersion': True, 'runs': []},
               {'schemaVersion': 1, 'runs': {}}, {'schemaVersion': 1, 'runs': [None]},
               {'schemaVersion': 1, 'runs': [ENTRY, ENTRY]}]
        for field, value in [('runId', 47900317483), ('runId', ''), ('runId', '0'),
                             ('headSha', 'not-a-sha'), ('headBranch', 'other'),
                             ('workflow', 'different.yml'), ('runAttempt', 0),
                             ('runAttempt', True), ('reason', ''),
                             ('createdAt', 'not-a-date'), ('reviewedAt', '2026-12-08'),
                             ('reviewedAt', '2026-12-06T13:00:00Z')]:
            changed = dict(ENTRY, **{field: value})
            bad.append({'schemaVersion': 1, 'runs': [changed]})
        for value in bad:
            with self.subTest(value=value):
                self.policy(value)
                with self.assertRaises(ValueError):
                    self.claim(run='48000000000')
                with self.assertRaises(ValueError):
                    schedule.verify_claim(self.root, self.env(run='47999999999'))
                with self.assertRaises(ValueError):
                    schedule.record(self.root, self.env(run='47999999999'), self.now)
                self.assertEqual(before, self.state_bytes())
        (self.root / schedule.QUARANTINE).write_text('{broken')
        with self.assertRaises(ValueError):
            self.claim(run='48000000000')
        self.assertEqual(before, self.state_bytes())

    def test_production_policy_names_the_reviewed_ghost_with_specific_evidence(self):
        entry = schedule.read_run_quarantine(ROOT)[RETIRED]
        self.assertEqual(entry['headSha'], ENTRY['headSha'])
        self.assertEqual(entry['createdAt'], ENTRY['createdAt'])
        self.assertEqual(entry['runAttempt'], 1)
        for field in ('jobsTotal', 'checkRunsTotal', 'dailyClaimReferences'):
            self.assertEqual(entry['evidence'][field], 0)
        self.assertEqual(entry['evidence']['cancelHttpStatus'], 409)
        self.assertEqual(entry['evidence']['forceCancelHttpStatus'], 409)


if __name__ == '__main__':
    unittest.main()
