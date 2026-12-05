"""Regression coverage for TPR collection row parsing and reviewed identities."""
import importlib.util
import sys
import unittest
from datetime import date
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("update_events", ROOT / "scripts" / "update_events.py")
MODULE = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = MODULE
SPEC.loader.exec_module(MODULE)

URL = "https://tprlive.co/collections/forrest-frank-the-jesus-generation-tour"
SOURCE = {"name": "TPR tour", "parser": "tpr", "authority": "promoter",
          "artists": ["Forrest Frank"], "eventTitle": "Forrest Frank: The Jesus Generation Tour"}
CHECKED = "2026-12-05T12:00:00Z"


def row(day, location, product, ticket=None, clock="7:00PM"):
    # The official December 4 collection uses these exact row/cell classes.
    return f"""<tr class="events-list-event">
      <td class="events-list-event__date">Jun {day}, 2027</td>
      <td class="events-list-event__time">{clock}</td>
      <td class="events-list-event__available "></td>
      <td class="events-list-event__location">{location}</td>
      <td class="events-list-event__links">
        <div class="events-list-event__tour"><a href="{product}">Event Info</a></div>
        <div class="events-list-event__tickets">
          {f'<a href="{ticket}">Buy Tickets</a>' if ticket else ''}
        </div>
      </td>
    </tr>"""


def collect(*rows):
    html = '<h1>Forrest Frank</h1><a href="https://example.com/navigation">Buy Tickets</a><table>'
    html += "".join(rows) + '</table>'
    with patch.object(MODULE, "catalog_date", return_value=date(2026, 12, 5)):
        return MODULE.collect_tpr_source(SOURCE, URL, html, {}, CHECKED)


class TPRSourceTests(unittest.TestCase):
    def test_dc_and_adjacent_rows_keep_dates_cities_and_links(self):
        events = collect(
            row(15, "Pittsburgh, PA", "/products/pittsburgh", "https://tickets.example/pittsburgh"),
            row(18, "Washington, D.C.", "/products/washington", "https://tickets.example/washington"),
            row(21, "Louisville, KY", "/products/louisville", "https://tickets.example/louisville"),
        )
        self.assertEqual([(e["startDate"], e["city"], e["state"], e["startTime"]) for e in events], [
            ("2027-06-15", "Pittsburgh", "PA", "19:00"),
            ("2027-06-18", "Washington", "DC", "19:00"),
            ("2027-06-21", "Louisville", "KY", "19:00"),
        ])
        self.assertEqual([e["ticketUrl"] for e in events], [
            "https://tickets.example/pittsburgh", "https://tickets.example/washington",
            "https://tickets.example/louisville"])
        self.assertEqual(events[1]["officialUrl"], "https://tprlive.co/products/washington")
        self.assertEqual(events[1]["sources"][0]["url"], URL)

    def test_unsupported_location_does_not_consume_or_shift_next_row(self):
        events = collect(
            row(15, "Unannounced, ZZ", "/products/unknown", "https://tickets.example/unknown"),
            row(18, "Washington, DC", "/products/dc", "https://tickets.example/dc"),
            row(21, "Louisville, KY", "/products/ky", "https://tickets.example/ky"),
        )
        self.assertEqual([(e["city"], e["ticketUrl"]) for e in events], [
            ("Washington", "https://tickets.example/dc"), ("Louisville", "https://tickets.example/ky")])

    def test_invalid_date_does_not_shift_ticket_links(self):
        events = collect(row(31, "Pittsburgh, PA", "/products/invalid", "https://tickets.example/invalid"),
                         row(21, "Louisville, KY", "/products/valid", "https://tickets.example/valid"))
        self.assertEqual(len(events), 1)
        self.assertEqual(events[0]["startDate"], "2027-06-21")
        self.assertEqual(events[0]["ticketUrl"], "https://tickets.example/valid")

    def test_missing_ticket_uses_own_event_info_without_shifting_next_row(self):
        events = collect(row(15, "Pittsburgh, PA", "/products/pittsburgh"),
                         row(18, "Washington, D.C.", "/products/dc", "https://tickets.example/dc"))
        self.assertEqual([e["ticketUrl"] for e in events],
                         ["https://tprlive.co/products/pittsburgh", "https://tickets.example/dc"])

    def test_empty_and_fragment_ticket_anchors_use_row_product(self):
        for href in ["", "#tickets"]:
            html = row(15, "Pittsburgh, PA", "/products/pittsburgh", "PLACEHOLDER")
            html = html.replace('href="PLACEHOLDER"', f'href="{href}"')
            event = collect(html)[0]
            self.assertEqual(event["ticketUrl"], "https://tprlive.co/products/pittsburgh")

    def test_two_same_city_dates_remain_two_events(self):
        events = collect(row(15, "Pittsburgh, PA", "/products/pittsburgh-15"),
                         row(16, "Pittsburgh, PA", "/products/pittsburgh-16", clock="8:30PM"))
        self.assertEqual(len(MODULE.merge_events(events)), 2)
        self.assertEqual(events[1]["startTime"], "20:30")
        self.assertNotEqual(events[0]["id"], events[1]["id"])

    def test_collection_prose_is_not_a_row(self):
        html = "Jun 18, 2027 7:00PM Washington, D.C. Event Info Buy Tickets Jun 21, 2027 7:00PM Louisville, KY Event Info Buy Tickets"
        self.assertEqual(MODULE.collect_tpr_source(SOURCE, URL, html, {}, CHECKED), [])

    def test_malformed_location_ui_text_is_rejected(self):
        self.assertEqual(collect(row(18, "Washington D.C. Event Info Buy Tickets Louisville, KY", "/products/broken")), [])

    def test_row_event_info_reconciles_to_reviewed_product_identity(self):
        generic = collect(row(15, "Pittsburgh, PA", "/products/pittsburgh", "https://tickets.example/pittsburgh"))[0]
        reviewed = dict(generic, id="manual:pittsburgh", title="Forrest Frank — The Jesus Generation World Tour",
                        venue="PNC Park", address="115 Federal Street", sourcePriority=112,
                        ticketUrl="https://tprlive.co/products/pittsburgh", sources=[])
        self.assertTrue(MODULE.events_are_duplicates(reviewed, generic))
        merged = MODULE.merge_events([reviewed, generic])
        self.assertEqual(len(merged), 1)
        self.assertEqual(merged[0]["id"], "manual:pittsburgh")
        self.assertEqual(merged[0]["venue"], "PNC Park")

    def test_only_placeholder_venues_lose_identity(self):
        for label in ["", "Venue not provided", "TBA", "to be announced", "Venue to be announced"]:
            self.assertEqual(MODULE.normalize_venue(label), "")
        self.assertTrue(MODULE.normalize_venue("PNC Park"))
        self.assertTrue(MODULE.normalize_venue("The Venue at River Cree"))

    def test_shared_collection_does_not_merge_distinct_cities_on_same_day(self):
        a = collect(row(15, "Pittsburgh, PA", "/products/pittsburgh"))[0]
        b = collect(row(15, "Harrisburg, PA", "/products/harrisburg"))[0]
        self.assertEqual(MODULE.event_url_identity(URL), "")
        self.assertFalse(MODULE.events_are_duplicates(a, b))
        self.assertEqual(len(MODULE.merge_events([a, b])), 2)

    def test_current_32_noncolliding_stops_keep_legacy_ids(self):
        # Date/location rows from the official collection captured December 4, 2026.
        stops = [('Jun 9, 2027', 'Raleigh, NC', 'official:83492a77c9366a8497c5'), ('Jun 11, 2027', 'Philadelphia, PA', 'official:3f0247b6c2c087f849fb'), ('Jun 15, 2027', 'Pittsburgh, PA', 'official:2963f513fa72994dd976'), ('Jun 18, 2027', 'Washington, D.C.', 'official:f6f8988ca41ea75aa4d2'), ('Jun 21, 2027', 'Louisville, KY', 'official:d3fc4265ef51ef439538'), ('Jun 23, 2027', 'Detroit, MI', 'official:a7797badd2b3bc9ff8d7'), ('Jun 26, 2027', 'Nashville, TN', 'official:b35bffc41afb471a3ec5'), ('Jul 7, 2027', 'Birmingham, AL', 'official:db7c8f17ae66ca321fe1'), ('Jul 9, 2027', 'Tampa, FL', 'official:5bd95b827886e91ac9ba'), ('Jul 11, 2027', 'Miami, FL', 'official:2e18d2567e2edd2032f0'), ('Jul 14, 2027', 'Atlanta, GA', 'official:4330e77e3dc9917ddd76'), ('Jul 16, 2027', 'Norman, OK', 'official:18693bf6f0cc41673e2e'), ('Jul 18, 2027', 'Ames, IA', 'official:8f45050168bad881e244'), ('Jul 23, 2027', 'Fayetteville, AR', 'official:47130d4e1ffe8a5089a6'), ('Jul 25, 2027', 'Columbus, OH', 'official:9f521f733c015c03c44e'), ('Jul 27, 2027', 'Chicago, IL', 'official:9b3d6e3697504a9bd46f'), ('Jul 29, 2027', 'Milwaukee, WI', 'official:c64f0f8e2d1fa9dcd587'), ('Jul 31, 2027', 'Minneapolis, MN', 'official:fc1242205e8fdb2ecc20'), ('Aug 2, 2027', 'St. Louis, MO', 'official:26a36ddf8745f4ac2d3f'), ('Aug 6, 2027', 'Arlington, TX', 'official:36dd000ab172bf4ad543'), ('Aug 8, 2027', 'San Antonio, TX', 'official:8f8240fd8a5841b21696'), ('Aug 22, 2027', 'Indianapolis, IN', 'official:539b5a189c3508b4ef1c'), ('Aug 26, 2027', 'Kansas City, MO', 'official:0751b0b124f7f73df473'), ('Aug 28, 2027', 'Denver, CO', 'official:3eb0ba952f58900ff29e'), ('Sep 1, 2027', 'Portland, OR', 'official:80bcfb117f333b7e280d'), ('Sep 3, 2027', 'Salt Lake City, UT', 'official:f12159d63e361d420a20'), ('Sep 5, 2027', 'Boise, ID', 'official:c0b779ab06ee982a6fef'), ('Sep 8, 2027', 'Seattle, WA', 'official:f89b085960934917d5f7'), ('Sep 12, 2027', 'San Diego, CA', 'official:49b48fbedf646286ba89'), ('Sep 16, 2027', 'Anaheim, CA', 'official:2c1a5b1c3941e829c49a'), ('Sep 18, 2027', 'Phoenix, AZ', 'official:f326093ae84fa13e4f64'), ('Sep 24, 2027', 'Houston, TX', 'official:53e7ceda78bca2e24621')]
        rows = [row(1, location, f"/products/stop-{index}").replace("Jun 1, 2027", when)
                for index, (when, location, _) in enumerate(stops)]
        events = collect(*rows)
        self.assertEqual(len(events), 32)
        self.assertEqual([event["id"] for event in events], [item[2] for item in stops])

    def test_repeated_row_is_one_event_and_keeps_legacy_id(self):
        stop = row(15, "Pittsburgh, PA", "/products/pittsburgh")
        once = collect(stop)
        repeated = collect(stop, stop)
        self.assertEqual(repeated, once)
        expected = "official:" + MODULE.event_hash([
            URL, SOURCE["eventTitle"], "2027-06-15", "Venue not provided", "Pittsburgh", "PA"])
        self.assertEqual(once[0]["id"], expected)

    def test_different_sessions_with_distinct_products_stay_separate(self):
        a = collect(row(15, "Pittsburgh, PA", "/products/matinee", clock="1:00PM"))[0]
        b = collect(row(15, "Pittsburgh, PA", "/products/evening", clock="7:00PM"))[0]
        self.assertFalse(MODULE.events_are_duplicates(a, b))
        self.assertEqual(len(MODULE.merge_events([a, b])), 2)


if __name__ == "__main__":
    unittest.main()
