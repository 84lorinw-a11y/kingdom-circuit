"""Protect the distinctions between collection, publication and a later recovery."""
import unittest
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
