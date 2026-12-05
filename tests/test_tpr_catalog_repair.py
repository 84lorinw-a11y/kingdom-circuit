"""Retain the reviewed TPR shows when bad collection records are replayed."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import catalog_removals
import owner_roster
import url_continuity as continuity

PAIRS = (
    ('manual:forrest-frank-jesus-generation-world-tour-pittsburgh-2027-06-15',
     'official:2963f513fa72994dd976', '2027-06-15', 'Pittsburgh', 'PA', 'PNC Park',
     '/event/forrest-frank-the-jesus-generation-world-tour-2027-06-15-pittsburgh-21bb01/',
     '/event/forrest-frank-the-jesus-generation-tour-2027-06-15-pittsburgh-6739e1/'),
    ('manual:forrest-frank-jesus-generation-world-tour-washington-2027-06-18',
     'official:ed0888d48083a347b733', '2027-06-18', 'Washington', 'DC', 'Nationals Park',
     '/event/forrest-frank-the-jesus-generation-world-tour-2027-06-18-washington-a7d53b/',
     '/event/forrest-frank-the-jesus-generation-tour-2027-06-18-washington-d-c-event-info-buy-tickets-jun-21-2027-7-00pm-louisville-8acdae/'),
)
CORRECTED_DC_ID = 'official:f6f8988ca41ea75aa4d2'


class TPRCatalogRepairTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        boundary = patch.object(catalog_removals, 'REVIEW_FILE', self.root / 'config/review-held-events.json')
        boundary.start()
        self.addCleanup(boundary.stop)
        roster_boundary = patch.object(owner_roster, 'ROOT', self.root)
        roster_boundary.start()
        self.addCleanup(roster_boundary.stop)
        continuity.save(self.root / 'config/owner-reviewed-roster.json', {
            'artists': [{'name': 'Forrest Frank'}, {'name': 'Lecrae'}], 'removedArtists': []})
        all_rules = json.loads((ROOT / continuity.RULES_FILE).read_text())
        keep_ids = {row[0] for row in PAIRS}
        rules = [row for row in all_rules['merges'] if row['keepId'] in keep_ids]
        self.assertEqual(2, len(rules))
        self.assertTrue(all(row.get('identityOnly') for row in rules))
        continuity.save(self.root / continuity.RULES_FILE, {'merges': rules})
        self.accepted = []
        self.aliases = []
        state = continuity.empty_state()
        for keep, alias, day, city, region, venue, path, old_path in PAIRS:
            accepted = {
                'id': keep, 'title': 'Forrest Frank — The Jesus Generation World Tour',
                'startDate': day, 'startTime': '19:00', 'timezone': 'America/New_York',
                'city': city, 'state': region, 'country': 'US', 'venue': venue,
                'artists': ['Forrest Frank', 'Lecrae'], 'headliner': 'Forrest Frank',
                'status': 'scheduled', 'eventType': 'concert',
                'officialUrl': 'https://tprlive.co/products/reviewed-' + city.lower(),
                'ticketUrl': '', 'ticketUrlVerified': False,
                'image': 'assets/events/reviewed-' + city.lower() + '.jpg',
                'imageType': 'event_artwork', 'imageOverride': True,
                'firstSeen': '2026-12-04T16:02:00+00:00',
                'publicDescription': 'Reviewed city announcement with Phil Wickham and Lecrae.',
            }
            bad = dict(accepted, id=alias, title='Forrest Frank: The Jesus Generation Tour',
                       venue='Venue to be announced', ticketUrl='https://tprlive.co/collections/tour',
                       image='https://tprlive.co/cdn/collection-poster.webp', firstSeen='2026-12-05T11:18:47Z')
            if region == 'DC':
                bad.update(city='Washington, D.C. Event Info Buy Tickets Jun 21, 2027 7:00PM Louisville',
                           state='KY', address='Untrusted provider address')
            self.accepted.append(accepted)
            self.aliases.append(bad)
            for event, target in ((accepted, path), (bad, old_path)):
                state['events'][event['id']] = {
                    'path': target, 'sourceIds': [],
                    'event': {key: copy.deepcopy(value) for key, value in event.items()
                              if key in continuity.SNAPSHOT_FIELDS},
                }
        continuity.save(self.root / continuity.STATE_FILE, state)
        continuity.save(self.root / 'event-history.json', {'events': [
            {'event': copy.deepcopy(event), 'firstSeenOnCalendar': event['firstSeen']}
            for event in [*self.accepted, *self.aliases]
        ]})
        self.history_bytes = (self.root / 'event-history.json').read_bytes()

    def reconcile(self, accepted, registry_only=False):
        continuity.save(self.root / 'events.json', [*self.aliases, *accepted])
        continuity.save(self.root / 'supplemental-events.json', [])
        continuity.prepare(self.root)
        rows = continuity.load(self.root / 'events.json', [])
        self.assertEqual({row['id'] for row in self.accepted}, {row['id'] for row in rows})
        self.assertEqual(2, len(rows))
        state = continuity.load(self.root / continuity.WORK_FILE, {})
        self.assertEqual(self.history_bytes, (self.root / 'event-history.json').read_bytes())
        for keep, alias, _, _, _, _, path, old_path in PAIRS:
            self.assertNotIn(alias, state['events'])
            self.assertEqual(path, state['events'][keep]['path'])
            self.assertEqual(path, state['redirects'][old_path])
            self.assertIn(alias, state['events'][keep]['sourceIds'])
            row = next(event for event in rows if event['id'] == keep)
            expected = next(event for event in self.accepted if event['id'] == keep)
            if registry_only:
                expected = {key: value for key, value in expected.items() if key in continuity.SNAPSHOT_FIELDS}
                self.assertNotIn('firstSeen', row)  # Do not substitute the rejected import's discovery date.
            for field, value in expected.items():
                self.assertEqual(value, row.get(field), field)
            self.assertNotIn('address', row)  # Do not fill unknown facts from the rejected alias.
        return state

    def test_repeated_import_preserves_every_reviewed_fact_and_discovery_date(self):
        for _ in range(2):
            self.reconcile(self.accepted)
            continuity.persist(self.root, self.root / continuity.WORK_FILE)

    def test_alias_reimport_uses_history_when_canonical_is_absent_from_active_feed(self):
        self.reconcile([])

    def test_registry_is_sufficient_when_history_contains_only_bad_alias(self):
        continuity.save(self.root / 'event-history.json', {'events': [{'event': e} for e in self.aliases]})
        self.history_bytes = (self.root / 'event-history.json').read_bytes()
        self.reconcile([], registry_only=True)

    def test_corrected_dc_collection_identity_does_not_create_another_show(self):
        corrected = copy.deepcopy(self.aliases[1])
        corrected.update(id=CORRECTED_DC_ID, city='Washington', state='DC',
                         officialUrl='https://tprlive.co/products/forrest-frank-the-jesus-generation-world-tour-washington-dc-june-18-2027')
        self.aliases.append(corrected)
        state = self.reconcile(self.accepted)
        self.assertNotIn(CORRECTED_DC_ID, state['events'])
        self.assertIn(CORRECTED_DC_ID, state['events'][PAIRS[1][0]]['sourceIds'])
        self.assertEqual(PAIRS[1][6], state['redirects'][continuity.generated_path(corrected)])

    def test_published_aliases_redirect_without_event_markup_or_sitemap_entries(self):
        self.reconcile(self.accepted)
        site = self.root / '_site'
        for keep, _, _, city, _, _, path, _ in PAIRS:
            file = continuity.target_file(site, path)
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_text(f'<html><head><title>{city}</title><link rel="canonical" href="{continuity.ORIGIN + path}"></head><body><h1>{city}</h1></body></html>')
        # This fixture contains only upcoming pages and no artwork library.
        # Asset retirement is independent of the reviewed identity redirects.
        with patch.object(continuity, 'publish_text_archives', return_value={'changedPages': 0}):
            continuity.finalize(self.root, site, '2026-12-05')
        sitemap = (site / 'sitemap.xml').read_text()
        for _, _, _, _, _, _, path, old_path in PAIRS:
            text = continuity.target_file(site, old_path).read_text()
            facts = continuity.PageFacts(text)
            self.assertEqual('0; url=' + continuity.ORIGIN + path, facts.refresh)
            self.assertEqual(continuity.ORIGIN + path, facts.canonical)
            self.assertNotIn('application/ld+json', text)
            self.assertNotIn(old_path, sitemap)
            self.assertIn(path, sitemap)
        self.assertEqual(self.history_bytes, (self.root / 'event-history.json').read_bytes())


if __name__ == '__main__':
    unittest.main()
