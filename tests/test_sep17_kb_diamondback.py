import hashlib
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path
from tests.catalog_history import load_catalog


ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "scripts"
if str(SCRIPTS) not in sys.path:
    sys.path.insert(0, str(SCRIPTS))

import add_past_show_archives as archives
import annual_artist_counts
import apply_verified_event_overrides as overrides
import build_seo_site
import update_events


EVENT_ID = overrides.KB_DIAMONDBACK_EVENT_ID
RUNTIME_ID = f"manual:{EVENT_ID}"
PUBLISHED_PATH = "/event/kb-at-diamondback-music-hall-with-skema-boy-2026-12-04-belleville-dd874c/"


def load(relative: str):
    return load_catalog(ROOT / relative)


def base_id(event: dict) -> str:
    return str(event.get("id") or "").removeprefix("manual:")


class KBDiamondbackProductionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manual = load("config/manual-events.json")
        cls.events = load("events.json")
        cls.supplemental = load("supplemental-events.json")
        history = load("event-history.json")
        cls.records = [entry for entry in history["events"]
                       if overrides.is_kb_diamondback_duplicate(entry["event"])]

    def test_verified_event_is_published_once_from_the_durable_manual_seed(self):
        manual = [event for event in self.manual if base_id(event) == EVENT_ID]
        runtime = [event for event in self.events if base_id(event) == EVENT_ID]
        supplemental = [event for event in self.supplemental if base_id(event) == EVENT_ID]

        self.assertEqual([EVENT_ID], [event["id"] for event in manual])
        self.assertEqual([RUNTIME_ID], [event["id"] for event in runtime])
        self.assertEqual([], supplemental)

        combined = [*self.events, *self.supplemental]
        matches = [event for event in combined if overrides.is_kb_diamondback_duplicate(event)]
        self.assertEqual([RUNTIME_ID], [event["id"] for event in matches])

    def test_cancelled_in_manual_seed_raw_feeds_and_history(self):
        # The catalog test helper can supply an archived event after rollover.
        # Check the raw feeds separately so they cannot carry a stale booking.
        raw = []
        for name in ("events.json", "supplemental-events.json"):
            rows = json.loads((ROOT / name).read_text(encoding="utf-8"))
            raw.extend(event for event in rows if overrides.is_kb_diamondback_duplicate(event))
        self.assertLessEqual(len(raw), 1)
        self.assertEqual([RUNTIME_ID], [entry["event"]["id"] for entry in self.records])
        seed = next(event for event in self.manual if event["id"] == EVENT_ID)
        for event in [seed, *raw, self.records[0]["event"]]:
            with self.subTest(event_id=event["id"]):
                self.assertEqual("cancelled", event.get("status"))
                self.assertEqual("cancelled", event.get("ticketAvailability"))
                self.assertEqual(["KB", "Skema Boy"], event["artists"])
                self.assertEqual("2026-12-04", event["startDate"])

    def test_cancelled_archive_retains_original_permalink_and_billing(self):
        record, = self.records
        event = record["event"]
        self.assertEqual(PUBLISHED_PATH, archives.event_path(event))
        page = archives.past_page(ROOT, event, {"kb", "skema-boy"})
        schema = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', page).group(1))
        self.assertEqual("https://schema.org/EventCancelled", schema["eventStatus"])
        self.assertEqual("https://kingdomcircuit.com" + PUBLISHED_PATH, schema["url"])
        self.assertNotIn("offers", schema)
        self.assertIn("This event was cancelled.", page)
        for name in ("KB", "Skema Boy"):
            self.assertIn(f'href="{archives.artist_path(name)}">{name}</a>', page)
        row = archives.archive_row(event, {"kb", "skema-boy"})
        self.assertIn(f'href="{PUBLISHED_PATH}"><strong>Cancelled</strong>', row)

    def test_archived_concert_credits_neither_artist_in_the_2026_ranking(self):
        record, = self.records
        self.assertTrue(record["observedOnOrAfterEventDate"])
        names = ("KB", "Skema Boy")
        catalog = {"asOf": "2026-12-08", "shows": [],
                   "artists": {archives.artist_path(name): [] for name in names}}
        ranking = annual_artist_counts.build_ranking(
            catalog, [{"name": name} for name in names], {"events": [record]}, [], [], year=2026)
        self.assertEqual({"KB": 0, "Skema Boy": 0}, {row["name"]: row["count"] for row in ranking["rows"]})
        self.assertEqual(0, ranking["shows"])

    def test_event_details_match_the_official_venue_and_ticket_listings(self):
        event = next(event for event in self.events if event.get("id") == RUNTIME_ID)
        # The current official venue listing has a newer advertised range.
        expected = {**overrides.KB_DIAMONDBACK_EVENT,
                    'price': 'Venue-advertised tickets: $16.95–$53.50; ticket options and availability may vary.'}
        for field in (
            "title", "startDate", "startTime", "doorsTime", "timezone",
            "venue", "address", "postalCode", "city", "state", "artists",
            "headliner", "supportActs", "ticketUrl", "officialUrl", "image",
            "imageType", "imagePosition", "price", "ageRestriction",
            "advertisedBilling", "sourceName", "organizer", "firstSeen",
            "lastVerified", "publicNotice",
        ):
            self.assertEqual(expected[field], event[field], field)

        self.assertTrue(event["lineupExplicit"])
        self.assertTrue(event["imageOverride"])
        source_urls = {source["url"] for source in event["sources"]}
        self.assertEqual(
            {
                overrides.KB_DIAMONDBACK_VENUE_URL,
                overrides.KB_DIAMONDBACK_TICKET_URL,
                overrides.KB_DIAMONDBACK_BANDSINTOWN_URL,
                overrides.KB_DIAMONDBACK_SCHEDULE_URL,
            },
            source_urls,
        )

    def test_full_resolution_official_image_is_local_and_valid(self):
        artwork = ROOT / overrides.KB_DIAMONDBACK_IMAGE
        self.assertTrue(artwork.is_file(), artwork)
        self.assertGreater(artwork.stat().st_size, 100_000)
        payload = artwork.read_bytes()
        self.assertEqual(b"\xff\xd8\xff", payload[:3])
        # Pin the reviewed, full-resolution 1683x2100 source bytes. The CI
        # test stage intentionally runs before optional image dependencies.
        self.assertEqual(
            "9138302b4c90d894b5acce139452e9249a57a5ab7413febc721d4df0b71bbd24",
            hashlib.sha256(payload).hexdigest(),
        )

    def test_manual_seed_normalizes_and_static_merge_keeps_one_event(self):
        manual = next(event for event in self.manual if event.get("id") == EVENT_ID)
        normalized = update_events.normalize_manual_event(manual, "2026-09-17T20:00:00Z")
        self.assertIsNotNone(normalized)
        self.assertEqual(RUNTIME_ID, normalized["id"])
        self.assertEqual(["KB", "Skema Boy"], normalized["artists"])
        self.assertEqual("cancelled", normalized["status"])

        merged = build_seo_site.merge_events(self.events, self.supplemental)
        matches = [event for event in merged if overrides.is_kb_diamondback_duplicate(event)]
        self.assertEqual([RUNTIME_ID], [event["id"] for event in matches])

    def test_late_override_removes_provider_duplicates_and_is_idempotent(self):
        provider_duplicate = {
            "id": "bandsintown:108921018",
            "title": "KB",
            "startDate": "2026-12-04",
            "startTime": "19:30",
            "venue": "Diamondback Music Hall",
            "city": "Belleville",
            "state": "MI",
            "artists": ["Skema Boy", "KB"],
            "headliner": "KB",
            "officialUrl": overrides.KB_DIAMONDBACK_BANDSINTOWN_URL,
            "ticketUrl": overrides.KB_DIAMONDBACK_TICKET_URL,
        }
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "events.json").write_text(
                json.dumps([*self.events, provider_duplicate]),
                encoding="utf-8",
            )
            (root / "supplemental-events.json").write_text(
                json.dumps([*self.supplemental, provider_duplicate]),
                encoding="utf-8",
            )

            overrides.apply(root)
            first_events = (root / "events.json").read_text(encoding="utf-8")
            first_supplemental = (root / "supplemental-events.json").read_text(encoding="utf-8")
            overrides.apply(root)

            self.assertEqual(first_events, (root / "events.json").read_text(encoding="utf-8"))
            self.assertEqual(
                first_supplemental,
                (root / "supplemental-events.json").read_text(encoding="utf-8"),
            )
            combined = json.loads(first_events) + json.loads(first_supplemental)
            matches = [event for event in combined if overrides.is_kb_diamondback_duplicate(event)]
            self.assertEqual([RUNTIME_ID], [event["id"] for event in matches])
            self.assertEqual("cancelled", matches[0]["status"])
            self.assertEqual("cancelled", matches[0]["ticketAvailability"])
            self.assertEqual(overrides.KB_DIAMONDBACK_EVENT["publicNotice"], matches[0]["publicNotice"])
            self.assertIn(overrides.KB_DIAMONDBACK_SCHEDULE_URL, {source["url"] for source in matches[0]["sources"]})


if __name__ == "__main__":
    unittest.main()
