import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import update_events as collector
from catalog_removals import removed_event


class ReachCalendarLinksTests(unittest.TestCase):
    source_url = "https://www.reachrecords.com/events/"
    source = {"name": "Reach calendar", "parser": "reach_records", "artist": "1K Phew"}

    def card(self, day, ticket_id, artist="1K Phew", city="Atlanta", state="GA"):
        return (f'<a href="https://www.bandsintown.com/e/{ticket_id}">'
                f'Feb {day} – {artist} TBD {city}, {state} RSVP</a>'
                f'<h1>{day}</h1><h5>Feb</h5><h5>2027</h5>'
                f'<h4>{artist}</h4><h6>TBD</h6><h6>{city}, {state}</h6>')

    def parse(self, html):
        return collector.collect_reach_records_source(
            self.source, self.source_url, html, {"1k phew": "1K Phew"},
            "2026-12-24T12:00:00Z")

    def test_adjacent_atlanta_dates_keep_distinct_ticket_identities_and_hold(self):
        html = self.card(12, "1041340211", artist="") + self.card(13, "1040595947")
        rows = self.parse(html)
        self.assertEqual(["2027-02-12", "2027-02-13"], [r["startDate"] for r in rows])
        self.assertEqual(["1041340211", "1040595947"],
                         [r["ticketUrl"].rsplit("/", 1)[-1] for r in rows])
        self.assertEqual("official:540ae4cdd11793a36815", rows[1]["id"])
        self.assertFalse(removed_event(rows[0]))
        self.assertTrue(removed_event(rows[1]))
        self.assertEqual(["2027-02-12"],
                         [r["startDate"] for r in rows if not removed_event(r)])

    def test_same_day_different_cities_keep_their_own_ticket_links(self):
        rows = self.parse(self.card(20, "111", city="New York", state="NY")
                          + self.card(20, "222", city="Elgin", state="IL"))
        self.assertEqual({("New York", "111"), ("Elgin", "222")},
                         {(r["city"], r["ticketUrl"].rsplit("/", 1)[-1]) for r in rows})

    def test_label_and_artist_pages_cannot_shift_the_held_occurrence(self):
        html = self.card(12, "1041340211", artist="") + self.card(13, "1040595947")
        label_rows = collector.collect_reach_records_source(
            {"name": "Reach label", "parser": "reach_records", "priority": 84},
            self.source_url, html, {"1k phew": "1K Phew"}, "2026-12-24T12:00:00Z")
        artist_rows = collector.collect_reach_records_source(
            dict(self.source, priority=86), "https://www.reachrecords.com/artists/1k-phew/",
            html, {"1k phew": "1K Phew"}, "2026-12-24T12:00:00Z")
        for order in ([*label_rows, *artist_rows], [*artist_rows, *label_rows]):
            rows = collector.merge_events(order)
            self.assertEqual(["2027-02-12", "2027-02-13"], [r["startDate"] for r in rows])
            self.assertEqual(["1041340211", "1040595947"],
                             [r["ticketUrl"].rsplit("/", 1)[-1] for r in rows])
            self.assertFalse(removed_event(rows[0]))
            self.assertTrue(removed_event(rows[1]))

    def test_missing_or_ambiguous_dated_link_falls_back_to_official_calendar(self):
        link = ("https://www.bandsintown.com/e/111", "Feb 12 – 1K Phew TBD Atlanta, GA RSVP")
        for links in ([link], [(link[0], link[1].replace("12", "13")),
                              ("https://www.bandsintown.com/e/222", link[1].replace("12", "13"))]):
            with self.subTest(links=links):
                self.assertEqual(self.source_url, collector.reach_calendar_ticket_url(
                    links, self.source_url, "2027-02-13", "TBD", "Atlanta", "GA", "1K Phew"))


if __name__ == "__main__":
    unittest.main()
