"""Regression coverage for reviewed published URLs predating the URL registry."""
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import url_continuity as uc
from catalog_removals import misattributed_event


class LegacyURLRecoveryTests(unittest.TestCase):
    def test_rejected_provider_identity_stays_out_of_archives_without_excluding_artist(self):
        event = {'id': 'bandsintown:1040008273', 'artists': ['Stixx aka Conejo'],
                 'startDate': '2026-10-15', 'city': 'Miami', 'state': 'FL'}
        self.assertTrue(misattributed_event(event))
        self.assertTrue(misattributed_event(dict(event, id='manual:bandsintown:1040008273')))
        self.assertTrue(misattributed_event(dict(event, id='other-source', bandsintownEventId='1040008273')))
        self.assertFalse(misattributed_event(dict(event, id='new-verified-booking', startDate='2027-01-15')))

    def test_reviewed_urls_survive_two_clean_rebuilds_without_changing_feeds(self):
        expectations = uc.load(ROOT / 'tests/fixtures/legacy-url-recovery.json', [])
        self.assertEqual(69, len(expectations))
        self.assertEqual(len(expectations), len({row['path'] for row in expectations}))
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name in (uc.STATE_FILE, uc.RULES_FILE, 'config/artists.json', 'event-history.json'):
                target = root / name
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(ROOT / name, target)
            for name in uc.FEEDS:
                uc.save(root / name, [])
            before = {name: (root / name).read_bytes() for name in uc.FEEDS}
            for cycle in range(2):
                site = root / ('site-' + str(cycle))
                site.mkdir()
                uc.prepare(root)
                state = uc.load(root / uc.WORK_FILE, {})
                # Stand-ins only for destinations owned by other renderers.
                # Event and retained-calendar pages must be built by continuity.
                targets = set(state['redirects'].values()) | {'/shows/', '/artists/', '/'}
                events = {row['path'] for row in state['events'].values()}
                calendars = {row['path'] for row in uc.load(root / uc.RULES_FILE, {})['retainedCalendars']}
                for path in targets - events - calendars:
                    file = uc.target_file(site, path)
                    file.parent.mkdir(parents=True, exist_ok=True)
                    file.write_text(uc.retained_page(path, 'Calendar', '<p>Browse shows.</p>'))
                uc.finalize(root, site, today='2026-12-03')
                sitemap = (site / 'sitemap.xml').read_text()
                for row in expectations:
                    with self.subTest(cycle=cycle, path=row['path']):
                        facts = uc.PageFacts(uc.target_file(site, row['path']).read_text())
                        self.assertEqual(uc.ORIGIN + row['canonical'], facts.canonical)
                        if row['kind'] == 'redirect':
                            self.assertEqual('0; url=' + uc.ORIGIN + row['canonical'], facts.refresh)
                            self.assertNotIn(uc.ORIGIN + row['path'] + '</loc>', sitemap)
                            self.assertFalse(facts.schemas)
                        elif row['kind'] == 'calendar':
                            self.assertIn('noindex', facts.robots)
                            self.assertTrue(uc.internal_event_paths(facts.links))
                        else:
                            self.assertFalse(facts.schemas)
                            if 'location-tbd' in row['path']:
                                self.assertIn('noindex', facts.robots)
                                self.assertNotIn(uc.ORIGIN + row['path'] + '</loc>', sitemap)
                self.assertFalse(uc.target_file(site, '/event/stixx-aka-conejo-at-zeyzey-2026-10-15-miami-b00619/').exists())
                self.assertFalse(uc.target_file(site, '/artists/stixx-aka-conejo/florida/').exists())
                self.assertEqual(before, {name: (root / name).read_bytes() for name in uc.FEEDS})
                uc.persist(root, root / uc.WORK_FILE)

    def test_unconfirmed_location_archive_does_not_claim_a_corrected_session(self):
        event = {'title': 'RWG TOUR 2026', 'startDate': '2026-09-22',
                 'startTime': '08:15', 'city': 'Location TBD', 'state': 'IL',
                 'artists': ['808 BEEZY']}
        with tempfile.TemporaryDirectory() as directory:
            site = Path(directory)
            path = '/event/rwg-tour-2026-2026-09-22-location-tbd-8-15-am-e22f77/'
            uc.restore_event(site, path, event, '2026-12-03')
            text = uc.target_file(site, path).read_text()
            self.assertIn('location was not confirmed', text)
            self.assertIn('08:15', text)
            self.assertNotIn('08:20', text)
            self.assertEqual('noindex,follow', uc.calendar_robots(path, text))


if __name__ == '__main__':
    unittest.main()
