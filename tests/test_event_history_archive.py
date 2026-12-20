from __future__ import annotations

import pathlib
import sys
import tempfile
import datetime as dt
import json
import os
import re
import unittest
from unittest.mock import patch

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import archive_event_history as archive
import add_past_show_archives as past_archives


class EventHistoryArchiveTests(unittest.TestCase):
    def setUp(self):
        self.catalog_day = dt.date(2026, 11, 22)
        self.enterContext(patch.dict(os.environ, {'KC_CATALOG_DAY': self.catalog_day.isoformat()}))

    def test_replay_preserves_original_discovery_and_links_across_rollover(self):
        cases = [
            ("manual:nye-holy-ghost-party-mcdonough-2026-12-31", "2026-12-31", "10215907364152336",
             "2026-12-09", "2026-12-18T23:23:13+00:00",
             "/event/new-year-s-eve-holy-ghost-party-2026-12-31-mcdonough-8f2989/"),
            ("manual:upper-room-tour-2k27-marysville-2027-01-16", "2027-01-16", "30101689279417595",
             "2026-11-22T21:56:42.387733+00:00", "2026-12-19T12:22:21+00:00",
             "/event/the-upper-room-tour-2k27-2027-01-16-marysville-d7efe7/"),
        ]
        for key, start, photo, wrong, correct, path in cases:
            original = dict(id=key, startDate=start, title="Live concert", firstSeen=correct,
                            officialUrl="https://www.facebook.com/photo/?fbid=" + photo, path=path)
            records, by_key = [], {}
            for day, row in ((19, original), (20, dict(original, firstSeen=wrong))):
                archive.upsert_snapshot([row], f"2026-12-{day}T20:00:00Z", by_key, records,
                                        dt.date(2026, 12, day), from_git=True)
            self.assertEqual(len(records), 1)
            self.assertEqual(records[0]["firstSeenOnCalendar"], correct)
            self.assertEqual(records[0]["event"], original)
            earlier = dict(original, firstSeen="2026-11-01")
            self.assertEqual(archive.canonicalize_known_event_identity(earlier), earlier)

    def test_cancelled_future_show_is_archived_once_without_marking_it_performed(self) -> None:
        date = (self.catalog_day + dt.timedelta(days=3)).isoformat()
        event = dict(id="cancelled-rooftop", title="Rooftop concert", startDate=date,
                     city="Washington", state="DC", artists=["Nate Period"],
                     confidence="high", status="cancelled", mergedFromIds=["manual:cancelled-rooftop"])
        records = [{"observedOnOrAfterEventDate": False, "event": event},
                   {"observedOnOrAfterEventDate": False, "event": dict(event, id="manual:cancelled-rooftop", mergedFromIds=[])},
                   {"observedOnOrAfterEventDate": False, "event": dict(event, id="scheduled-rooftop", status="scheduled", mergedFromIds=[])}]
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            (root / "event-history.json").write_text(json.dumps({"events": records}))
            selected, _ = past_archives.load_events(root)
            self.assertEqual([event["id"]], [e["id"] for e in selected])
            self.assertEqual(records, json.loads((root / "event-history.json").read_text())["events"])
            for day in (date, (self.catalog_day - dt.timedelta(days=1)).isoformat()):
                page = past_archives.past_page(root, dict(event, startDate=day), set())
                self.assertIn('https://schema.org/EventCancelled', page)
                self.assertNotIn('EventCompleted', page)
                self.assertIn('This event was cancelled.', page)
                self.assertNotIn('This event has passed.', page)
                self.assertIn('Originally scheduled', page)
            self.assertIn('<strong>Cancelled</strong>', past_archives.archive_row(event, set()))
            self.assertIn('Show archive', past_archives.section(selected, set()))
            from apply_public_audit_repairs import repair_event_page
            from collections import defaultdict
            repaired = repair_event_page(page, pathlib.Path('event/rooftop/index.html'), {}, defaultdict(int))
            self.assertIn('<title>Cancelled: Rooftop concert', repaired)
            self.assertNotIn('Date to be announced', repaired)
            self.assertLess(page.index('This event was cancelled.'), page.index('<article'))

    def test_approved_cancellation_survives_rollover_without_restoring_artist_profile(self):
        event = {
            "id": "manual:madiel-lara-columbus-2026-12-12",
            "title": "Madiel Lara Live in Columbus", "startDate": "2026-12-12",
            "city": "Columbus", "state": "OH", "country": "US",
            "artists": ["Madiel Lara"], "status": "cancelled", "confidence": "high",
            "officialUrl": "https://boletos.com/madiel-lara-columbus-oh/90704/",
            "image": "assets/events/columbus.jpg", "imageType": "event_artwork",
        }
        href = "/event/madiel-lara-live-in-columbus-2026-12-12-columbus-c8fc58/"
        for day in ("2026-12-12", "2026-12-13"):
            with self.subTest(day=day), tempfile.TemporaryDirectory() as tmp:
                root = pathlib.Path(tmp)
                (root / "config").mkdir()
                (root / "config/artists.json").write_text(json.dumps([{"name": "Hulvey"}]))
                image = root / event["image"]
                image.parent.mkdir(parents=True)
                image.write_bytes(b"approved poster")
                others = [dict(event, id="unapproved"), dict(event, officialUrl=""),
                          dict(event, status="scheduled"), dict(event, status="private")]
                def write_history(events):
                    records = [{"observedOnOrAfterEventDate": True, "event": e} for e in events]
                    (root / "event-history.json").write_text(json.dumps({"events": records}))

                with patch.dict(os.environ, {"KC_CATALOG_DAY": day}):
                    write_history(others)
                    self.assertEqual([], past_archives.load_events(root)[0])
                    write_history([event])
                    result = past_archives.apply_past_show_archives(root)
                self.assertEqual(1, result["pastEventPages"])
                page = (root / href.strip("/") / "index.html").read_text()
                self.assertIn('rel="canonical" href="https://kingdomcircuit.com' + href + '"', page)
                self.assertIn("This event was cancelled.", page)
                self.assertIn("https://schema.org/EventCancelled", page)
                self.assertNotIn("EventCompleted", page)
                self.assertNotIn('"offers"', page)
                self.assertIn(event["officialUrl"], page)
                self.assertIn(event["image"], page)
                self.assertNotIn("/artists/madiel-lara/", page)
                self.assertFalse((root / "artists/madiel-lara/index.html").exists())

    def test_archived_requested_address_survives_final_indexing(self) -> None:
        from finalize_seo_indexing_core import finalize_requested_event_address
        event = next(e for e in json.loads((ROOT / "config/manual-events.json").read_text())
                     if e["id"] == "new-kids-on-the-block-concert-orlando-2026-10-16")
        event = dict(event, id="manual:" + event["id"])
        with tempfile.TemporaryDirectory() as tmp:
            page = past_archives.past_page(pathlib.Path(tmp), event, set())
        result = finalize_requested_event_address(page, past_archives.event_path(event))
        self.assertIn('data-kc-full-address="true"', result)
        self.assertIn('6881 West Colonial Drive<br>Orlando, FL 32818', result)

    def test_archive_preserves_country_without_inventing_missing_address(self) -> None:
        event = dict(id="canadian-show", title="Canadian show", startDate="2026-10-16",
                     city="Toronto", state="ON", country="CA", artists=["JJ Stone"])
        with tempfile.TemporaryDirectory() as tmp:
            page = past_archives.past_page(pathlib.Path(tmp), event, set())
        schema = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', page).group(1))
        address = schema["location"]["address"]
        self.assertEqual(address["addressCountry"], "CA")
        self.assertNotIn("streetAddress", address)
        self.assertNotIn("postalCode", address)

    def test_rejected_identity_cannot_return_from_current_saved_or_git_history(self) -> None:
        bad = {"id": "bandsintown:1039610768", "artists": ["ZEKE"], "startDate": "2026-10-15"}
        future_bad = {"id": "future-wrong-zeke", "bandsintownArtistId": "32942", "startDate": "2026-12-01"}
        good = {"id": "manual:flavor-fest-2026-friday-concerts", "artists": ["ZEKE"], "startDate": "2026-11-06"}
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            source, history = root / "events.json", root / "event-history.json"
            source.write_text(json.dumps([bad, future_bad, good]))
            history.write_text(json.dumps({"events": [{"archiveKey": archive.archive_key(bad), "event": bad}]}))
            with patch.object(archive, "EVENT_FILES", (source,)), patch.object(archive, "HISTORY_FILE", history), patch.object(archive, "git_event_snapshots", return_value=[("2026-10-12T00:00:00Z", [bad, future_bad, good])]):
                archive.main()
                archive.main()
            result = json.loads(history.read_text())
            self.assertEqual([good["id"]], [r["event"]["id"] for r in result["events"]])
            self.assertEqual(1, result["summary"]["totalArchived"])

    def test_both_public_event_feeds_are_archived(self) -> None:
        self.assertEqual(
            ["events.json", "supplemental-events.json"],
            [path.name for path in archive.EVENT_FILES],
        )

    def test_same_event_id_has_a_stable_archive_key(self) -> None:
        event = {"id": "submitted:example", "title": "Example"}
        self.assertEqual("id:submitted:example", archive.archive_key(event))

    def test_ticketmaster_case_collision_keeps_each_original_url_and_history(self):
        from build_seo_site import event_path
        portland = dict(id="ticketmaster:Z7r9jZ1AAAVqS", city="Portland", state="OR",
                        title="Forrest Frank w/ Phil Wickham", startDate="2027-09-01")
        chicago = dict(id="ticketmaster:Z7r9jZ1AAAVqs", city="Chicago", state="IL",
                       title="Forrest Frank w/ Phil Wickham", startDate="2027-07-27")
        snapshots = [("2026-12-12T11:49:13Z", [portland]), ("2026-12-16T11:55:15Z", [chicago])]
        for first, second in ((portland, chicago), (chicago, portland)):
            with self.subTest(first=first["city"]), tempfile.TemporaryDirectory() as tmp:
                feed = pathlib.Path(tmp) / "events.json"
                history = pathlib.Path(tmp) / "event-history.json"
                def run(day, events, versions):
                    feed.write_text(json.dumps(events))
                    with patch.object(archive, "EVENT_FILES", (feed,)), patch.object(
                        archive, "HISTORY_FILE", history
                    ), patch.object(archive, "git_event_snapshots", return_value=versions), patch.dict(
                        os.environ, {"KC_CATALOG_DAY": day}
                    ), patch.object(archive, "now_iso", return_value=day + "T12:00:00Z"):
                        archive.main()
                    rows = json.loads(history.read_text())["events"]
                    self.assertEqual(len(rows), len({row["archiveKey"] for row in rows}))
                    return {row["event"]["city"]: row for row in rows}

                if first == portland:
                    # The live migration starts with Portland in the legacy
                    # slot. Chicago is recoverable only from the Git feed.
                    before = run("2026-12-17", [portland], [snapshots[0]])
                    rows = run("2026-12-17", [portland], snapshots)
                    self.assertEqual(rows["Portland"], before["Portland"])
                    self.assertEqual(rows["Chicago"]["calendarPresence"], "absent")
                    self.assertFalse(rows["Chicago"]["observedOnOrAfterEventDate"])
                    self.assertEqual(run("2026-12-17", [portland], snapshots), rows)
                rows = run("2026-12-17", [first, second], [])
                self.assertEqual(set(rows), {"Portland", "Chicago"})
                self.assertEqual(rows[first["city"]]["archiveKey"], "id:ticketmaster:z7r9jz1aaavqs")
                self.assertTrue(all(r["calendarPresence"] == "present" for r in rows.values()))
                keys = {city: row["archiveKey"] for city, row in rows.items()}
                for day, state in (("2027-07-27", "today"), ("2027-07-28", "past")):
                    rows = run(day, [portland], snapshots)
                    self.assertEqual(keys, {city: row["archiveKey"] for city, row in rows.items()})
                    self.assertEqual(rows["Portland"]["calendarPresence"], "present")
                    self.assertEqual(rows["Chicago"]["calendarPresence"], "absent")
                    self.assertEqual(rows["Chicago"]["dateState"], state)
                    self.assertEqual(rows["Portland"]["dateState"], "upcoming")
                    self.assertEqual(rows["Portland"]["firstGitObservedAt"], snapshots[0][0])
                    self.assertEqual(rows["Chicago"]["firstGitObservedAt"], snapshots[1][0])
                    self.assertEqual(event_path(rows["Chicago"]["event"]),
                                     "/event/forrest-frank-w-phil-wickham-2027-07-27-chicago-32269c/")
                    self.assertEqual(event_path(rows["Portland"]["event"]),
                                     "/event/forrest-frank-w-phil-wickham-2027-09-01-portland-5226ce/")

    def test_known_silver_spring_provider_geocode_is_repaired(self) -> None:
        repaired = archive.canonicalize_known_event_identity(
            {
                "id": "bandsintown:108188679",
                "bandsintownEventId": "108188679",
                "title": "Hulvey at Fillmore Silver Spring",
                "startDate": "2026-09-08",
                "startTime": "18:30",
                "venue": "Fillmore Silver Spring",
                "city": "Spring Valley",
                "state": "DC",
                "artists": ["Hulvey"],
            }
        )
        self.assertEqual("Silver Spring", repaired["city"])
        self.assertEqual("MD", repaired["state"])
        self.assertEqual("19:00", repaired["startTime"])
        self.assertEqual(["Hulvey", "indie tribe.", "Kijan Boone"], repaired["artists"])

    def test_past_archive_adds_yesterday_on_the_next_day(self) -> None:
        today = self.catalog_day
        events = []
        for days_ago in (0, 1):
            event_date = today - dt.timedelta(days=days_ago)
            events.append(
                {
                    "observedOnOrAfterEventDate": True,
                    "event": {
                        "id": f"show-{days_ago}",
                        "title": f"Show {days_ago}",
                        "startDate": event_date.isoformat(),
                        "city": "Chicago",
                        "state": "IL",
                        "artists": ["Hulvey"],
                        "verifiedVersion": True,
                    },
                }
            )
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            (root / "config").mkdir()
            (root / "config/artists.json").write_text(
                json.dumps([{"name": "Hulvey"}]), encoding="utf-8"
            )
            (root / "event-history.json").write_text(
                json.dumps({"events": events}), encoding="utf-8"
            )
            selected, _ = past_archives.load_events(root)
        self.assertEqual(["show-1"], [event["id"] for event in selected])


if __name__ == "__main__":
    unittest.main()
