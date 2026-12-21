import contextlib
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError


SPEC = importlib.util.spec_from_file_location(
    "pilot", Path(__file__).resolve().parents[1] / "scripts/search_eventbrite_index_pilot.py")
pilot = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(pilot)


class PilotTests(unittest.TestCase):
    def make_source(self, root):
        (root / "config").mkdir()
        data = {
            "config/artists.json": [{"name": "Canadian Artist"}, {"name": "US Artist"},
                                    {"name": "Discovery Artist"}, {"name": "Disabled", "enabled": False}],
            "events.json": [
                {"startDate": "2099-01-01", "artists": ["Canadian Artist"], "country": "CA",
                 "ticketUrl": "https://www.eventbrite.ca/e/show-tickets-1234567890"},
                {"startDate": "2099-01-01", "artists": ["US Artist"], "country": "US",
                 "ticketUrl": "https://www.eventbrite.com/e/show-tickets-2234567890"},
                {"startDate": "2000-01-01", "artists": ["Discovery Artist"],
                 "ticketUrl": "https://www.eventbrite.com/e/old-tickets-3234567890"},
            ],
            "supplemental-events.json": [],
            "config/manual-events.json": [],
        }
        for name, value in data.items():
            (root / name).write_text(json.dumps(value))

    def test_allowlisted_ticket_hosts_and_identity(self):
        self.assertEqual(pilot.ticket("https://www.eventbrite.ca/e/show-tickets-1234567890?aff=test"),
                         ("1234567890", "https://www.eventbrite.ca/e/show-tickets-1234567890"))
        for url in ["https://eventbrite.com.attacker.test/e/t-1234567890",
                    "https://eventbrite.com@attacker.test/e/t-1234567890",
                    "https://eventbrite.com:443/e/t-1234567890", "file:///e/t-1234567890",
                    "https://www.eventbrite.com/d/united-states/chh/", "https://["]:
            with self.subTest(url=url):
                self.assertIsNone(pilot.ticket(url))

    def test_controls_include_canada_and_disabled_are_excluded(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            self.make_source(root)
            artists, controls, known, total = pilot.pilot_inputs(root, "2026-12-21", 3)
            self.assertEqual(total, 3)
            self.assertEqual(artists[0]["name"], "Canadian Artist")
            self.assertEqual(set(controls), {"Canadian Artist", "US Artist"})
            self.assertIn("3234567890", known)
            self.assertNotIn("Disabled", [row["name"] for row in artists])

    def test_sample_deduplicates_country_hosts_and_excludes_known_from_leads(self):
        hits = ["https://www.eventbrite.ca/e/known-tickets-1234567890?aff=one",
                "https://www.eventbrite.com/e/known-tickets-1234567890?aff=two",
                "https://www.eventbrite.com/e/new-tickets-2234567890",
                "https://attacker.test/e/fake-tickets-3234567890"]
        report = pilot.run_pilot([{"name": "Artist"}], {"Artist": {"1234567890"}},
                                 {"1234567890"}, "test", lambda *_: {
                                     "usage": {"credits": 1}, "results": [{"url": url} for url in hits]})
        self.assertEqual(report["status"], "completed_sample")
        self.assertEqual(len(report["indexedTickets"]), 2)
        self.assertEqual([row["eventbriteId"] for row in report["newLeadsForReview"]], ["2234567890"])
        self.assertEqual(report["controls"][0]["rediscoveredIds"], ["1234567890"])
        self.assertEqual(report["newLeadsForReview"][0]["reviewStatus"], "unverified")

    def test_quota_or_auth_error_stops_without_retries(self):
        for code in [401, 403, 429, 432, 433]:
            calls = []
            def failed(*_):
                calls.append(1)
                raise HTTPError("https://api.tavily.com/search", code, "service error", {}, None)
            report = pilot.run_pilot([{"name": "One"}, {"name": "Two"}], {}, set(), "test", failed)
            self.assertEqual(len(calls), 1)
            self.assertEqual(report["status"], "stopped")
            self.assertEqual(report["responded"], 0)
            self.assertEqual(report["notAttemptedArtists"], ["Two"])

    def test_missing_or_unexpected_usage_cannot_be_reported_as_success(self):
        for response in [{"results": []}, {"results": [], "usage": {"credits": 2}},
                         {"results": [], "usage": {"credits": True}}, {"results": None, "usage": {"credits": 1}}]:
            report = pilot.run_pilot([{"name": "Artist"}], {}, set(), "test", lambda *_: response)
            self.assertEqual(report["status"], "stopped")

    def test_no_results_is_a_response_not_proof_of_no_events(self):
        report = pilot.run_pilot([{"name": "Artist"}], {}, set(), "test",
                                 lambda *_: {"results": [], "usage": {"credits": 1}})
        self.assertEqual(report["artistChecks"][0]["status"], "responded")
        self.assertEqual(report["status"], "completed_sample")

    def test_requests_cannot_exceed_pilot_limit(self):
        with self.assertRaises(ValueError):
            pilot.run_pilot([{"name": str(i)} for i in range(21)], {}, set(), "test")
        data = pilot.request_data({"name": "Artist", "aliases": ["Alias", "Artist"]})
        self.assertEqual(data["search_depth"], "basic")
        self.assertFalse(data["auto_parameters"])
        self.assertFalse(data["include_raw_content"])
        self.assertEqual(data["include_domains_mode"], "restrict")
        self.assertEqual(data["include_domains"], ["eventbrite.com", "eventbrite.ca"])
        self.assertIn('"Alias"', data["query"])

    def test_dry_run_never_calls_search_and_missing_key_is_explicit(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            self.make_source(root)
            report = root / "report.json"
            command = ["pilot", "--source", str(root), "--report", str(report)]
            with patch.dict(os.environ, {}, clear=True), patch.object(pilot, "search") as lookup:
                with patch("sys.argv", command), contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(pilot.main(), 0)
                self.assertEqual(json.loads(report.read_text())["status"], "dry_run")
                with patch("sys.argv", command + ["--search"]), contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(pilot.main(), 1)
                self.assertEqual(json.loads(report.read_text())["status"], "not_configured")
                self.assertEqual(json.loads(report.read_text())["attempted"], 0)
                lookup.assert_not_called()


if __name__ == "__main__":
    unittest.main()
