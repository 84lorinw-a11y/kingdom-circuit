"""Protect the distinctions between collection, publication and a later recovery."""
import unittest
import io
import json
import zipfile
import morning as m
from unittest.mock import patch


class Receipts(unittest.TestCase):
    date = "2026-12-21"

    def setUp(self):
        self.rows = {}
        for number, mode in enumerate(("dates", "full"), 1):
            stages = dict.fromkeys(("source_save", "build", "deployment", "live", "freshness"), "success")
            stages["collection"] = "success" if mode == "full" else "skipped"
            self.rows[mode + ":" + self.date] = dict(
                mode=mode, day=self.date, catalogDay=self.date, runId=str(number),
                stages=stages, savedSourceSha="a" * 40, conclusion="success", attempt=1)
        self.full = self.rows["full:" + self.date]
        self.status = dict(completed=self.rows, scheduled=self.rows.copy(), latest=self.full)
        self.deployed = dict(run_id=2, conclusion="success", stages=self.full["stages"].copy())

    def plan(self):
        return m.plan(self.status, self.deployed, self.date)

    def test_recovered_full_and_newer_dates(self):
        self.status["scheduled"]["full:" + self.date] = dict(runId="7", conclusion="failure")
        self.status["latest"] = self.rows["dates:" + self.date].copy()
        self.status["latest"]["runId"] = "8"
        self.deployed.update(run_id=8, stages=self.status["latest"]["stages"])
        self.assertEqual(self.plan()["full"]["runId"], "2")

    def test_missing_schedule(self):
        self.status["scheduled"] = {}
        self.assertRaises(ValueError, self.plan)

    def failed_full_with_later_publication(self):
        self.full.update(conclusion="failure", catalogDay="", attemptedCatalogDay=self.date)
        self.full["stages"].update(build="failure", deployment="skipped", live="skipped", freshness="skipped")
        latest = self.rows["dates:" + self.date].copy()
        latest.update(runId="8", savedSourceSha="b" * 40)
        self.status["latest"] = latest
        self.deployed.update(run_id=8, stages=latest["stages"].copy())

    def test_saved_scan_can_be_selected_for_build_only_recovery(self):
        self.failed_full_with_later_publication()
        selected = self.plan()
        self.assertEqual(selected["full"]["publicationRecoveredBy"], m.release(selected["latest"]))
        self.assertEqual(self.full["conclusion"], "failure")
        self.assertNotIn("publicationRecoveredBy", self.full)

    def test_build_only_recovery_cannot_hide_collection_or_save_failure(self):
        self.failed_full_with_later_publication()
        for stage in ("collection", "source_save"):
            with self.subTest(stage=stage):
                self.full["stages"][stage] = "failure"
                self.assertRaises(ValueError, self.plan)
                self.full["stages"][stage] = "success"

    def test_build_only_recovery_requires_current_day_and_later_run(self):
        self.failed_full_with_later_publication()
        self.full["attemptedCatalogDay"] = "2026-12-20"
        self.assertRaises(ValueError, self.plan)
        self.full["attemptedCatalogDay"] = self.date
        self.full["runId"] = "9"
        self.assertRaises(ValueError, self.plan)

    def test_build_only_recovery_requires_all_live_publication_stages(self):
        self.failed_full_with_later_publication()
        for stage in ("source_save", "build", "deployment", "live", "freshness"):
            with self.subTest(stage=stage):
                self.status["latest"]["stages"][stage] = "failure"
                self.assertRaises(ValueError, self.plan)
                self.status["latest"]["stages"][stage] = "success"

    def test_recovery_requires_original_discovery_artifact_and_collection_gates(self):
        self.failed_full_with_later_publication()
        row = self.plan()['full']
        receipt = dict(status='complete', errors=[], collectionStartedAt=self.date+'T11:00:00Z',
                       artistsExpected=532, rosterSha256='roster', stages={})
        steps = [{'name':name, 'conclusion':'success'} for name in (
            'Verify every collection stage belongs to this pass and current roster',
            'Validate refreshed source before publication', 'Save refreshed event data')]
        def request(path, raw=False):
            if path.endswith('/jobs'):
                return {'jobs':[{'steps':steps}]}
            if '/artifacts?' in path:
                return {'artifacts':[dict(name='publication-audit-2-1', expired=False, size_in_bytes=1000, id=7)]}
            data = io.BytesIO()
            with zipfile.ZipFile(data, 'w') as archive:
                archive.writestr('discovery-receipt.json', json.dumps(receipt))
            return data.getvalue()
        with patch.object(m, 'get', side_effect=request):
            evidence = m.audit(row)
            self.assertEqual(evidence['originalConclusion'], 'failure')
            self.assertNotIn('bytes', evidence)  # Failed build is never reported as passed.
            steps[0]['conclusion'] = 'failure'
            self.assertRaises(ValueError, m.audit, row)
            steps[0]['conclusion'] = 'success'
            receipt['errors'] = ['missing provider receipt']
            self.assertRaises(ValueError, m.audit, row)

    def test_recovery_requires_saved_scan_ancestry(self):
        self.failed_full_with_later_publication()
        def request(path, raw=False):
            if path == 'git/ref/heads/main': return {'object':{'sha':'c'*40}}
            if 'daily-publication-status' in path: return json.dumps(self.status)
            if 'live-deploy-status' in path: return json.dumps(self.deployed)
            if path.startswith('compare/'): return {'merge_base_commit':{'sha':'wrong'}}
            raise AssertionError(path)
        with patch.object(m, 'get', side_effect=request), patch.object(m, 'verify_release'), \
                patch.object(m, 'audit', return_value={'bytes':100, 'shows':1}):
            self.assertRaisesRegex(ValueError, 'does not include full discovery', m.prepare, {'day':self.date})

    def test_later_verified_full_recovers_failed_overnight_date_publication(self):
        self.rows["dates:" + self.date]["conclusion"] = "failure"
        selected = self.plan()
        self.assertEqual(selected["dates"], self.full)
        self.assertEqual(self.rows["dates:" + self.date]["conclusion"], "failure")

    def test_full_collection_is_still_required_for_date_recovery(self):
        self.rows["dates:" + self.date]["conclusion"] = "failure"
        self.full["stages"]["collection"] = "skipped"
        self.assertRaises(ValueError, self.plan)

    def test_newer_failed_date_run_is_not_hidden_by_older_full_run(self):
        self.rows["dates:" + self.date].update(conclusion="failure", runId="3")
        self.assertRaises(ValueError, self.plan)

    def test_unfinished_date_claim_is_not_success(self):
        self.rows["dates:" + self.date]["conclusion"] = "started"
        self.assertRaises(ValueError, self.plan)

    def test_claim_is_not_completion(self):
        self.rows.pop("full:" + self.date)
        self.assertRaises(ValueError, self.plan)

    def test_each_stage_required(self):
        for stage in self.full["stages"]:
            with self.subTest(stage=stage):
                self.full["stages"][stage] = "failure"
                self.assertRaises(ValueError, self.plan)
                self.full["stages"][stage] = "success"

    def test_dates_cannot_replace_collection(self):
        self.rows["full:" + self.date] = self.rows["dates:" + self.date]
        self.assertRaises(ValueError, self.plan)

    def test_stale_even_if_claimed(self):
        self.full["catalogDay"] = "2026-12-20"
        self.assertRaises(ValueError, self.plan)

    def test_deploy_disagreement(self):
        self.deployed["run_id"] = 1
        self.assertRaises(ValueError, self.plan)

    def test_source_missing(self):
        self.full["savedSourceSha"] = ""
        self.assertRaises(ValueError, self.plan)

    def test_release_race(self):
        with patch.object(m, "public", return_value={"asOf": m.day(), "releaseId": "different"}):
            self.assertRaises(ValueError, m.verify_release, {"day": m.day(), "release": m.release(self.full)})
