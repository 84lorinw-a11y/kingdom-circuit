import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from annual_artist_counts import build_ranking, event_path


class AnnualArtistCountsTest(unittest.TestCase):
    artists = [{"name": "Anna", "aliases": ["Anna B"]}, {"name": "Jo"}, {"name": "Kay"}]
    show = {"id": "community-concert", "title": "Community concert", "startDate": "2027-01-22",
            "city": "Toronto", "state": "ON", "country": "CA", "artists": ["Anna B", "Jo"],
            "status": "scheduled", "eventType": "concert", "confidence": "high"}

    def ranking(self, as_of, *, billed=(), current=(), observed=False):
        path = event_path(self.show)
        catalog = {"asOf": as_of, "shows": [], "artists": {
            "/artists/anna/": [], "/artists/jo/": [], "/artists/kay/": []}}
        if billed is not None:
            catalog["shows"].append({"path": path, "date": self.show["startDate"]})
            for profile in billed:
                catalog["artists"][profile].append(path)
        history = {"events": [{"event": self.show, "observedOnOrAfterEventDate": observed}]}
        return build_ranking(catalog, self.artists, history, current, [])

    def test_public_then_archived_concert_keeps_its_credits_and_ties(self):
        before = self.ranking("2027-01-21", billed=["/artists/anna/", "/artists/jo/"],
                              current=[self.show])
        after = self.ranking("2027-01-23", billed=None, observed=True)
        self.assertEqual(before["rows"], after["rows"])
        self.assertEqual([(r["name"], r["rank"], r["count"]) for r in after["rows"]],
                         [("Anna", 1, 1), ("Jo", 1, 1), ("Kay", None, 0)])
        self.assertEqual((after["shows"], after["artists_with_shows"]), (1, 2))

    def test_dropped_booking_requires_evidence_through_event_day(self):
        for day in ("2027-01-21", "2027-01-23"):
            with self.subTest(day=day):
                self.assertEqual(self.ranking(day, billed=None)["shows"], 0)

    def test_later_correction_overrules_an_observed_archive_record(self):
        for changes in ({"status": "canceled"}, {"status": "postponed"},
                        {"startDate": "2028-01-22"}, {"musicConfirmed": False}):
            with self.subTest(changes=changes):
                result = self.ranking("2027-02-01", billed=None, observed=True,
                                      current=[{**self.show, **changes}])
                self.assertEqual(result["shows"], 0)
        corrected = {**self.show, "artists": ["Kay"]}
        result = self.ranking("2027-02-01", billed=None, observed=True, current=[corrected])
        self.assertEqual([(r["name"], r["count"]) for r in result["rows"]],
                         [("Kay", 1), ("Anna", 0), ("Jo", 0)])

    def test_unlinked_listing_cannot_regain_an_old_credit_from_history(self):
        result = self.ranking("2027-01-23", billed=[], current=[self.show], observed=True)
        self.assertEqual(result["shows"], 0)


if __name__ == "__main__":
    unittest.main()
