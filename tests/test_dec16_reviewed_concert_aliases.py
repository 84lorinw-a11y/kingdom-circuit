"""Reimport the reviewed Chicago and Berkeley provider cards without losing their bills."""
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import apply_oct3_concert_corrections as october
import catalog_removals
import owner_roster
import url_continuity as continuity


class ReviewedConcertAliasTests(unittest.TestCase):
    def test_berkeley_source_refresh_restores_the_reviewed_lineup(self):
        slug = 'miles-minnick-christlike-christmas-berkeley-2026-12-17'
        approved_file = 'config/oct3-verified-concerts.json'
        approved = next(row for row in continuity.load(ROOT / approved_file, []) if row['id'] == slug)
        manual = next(row for row in continuity.load(ROOT / 'config/manual-events.json', []) if row['id'] == slug)
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            continuity.save(root / approved_file, [approved])
            partial = dict(manual, artists=['Miles Minnick'], officialBill=['Miles Minnick'])
            history_row = {'event': dict(partial, id='manual:' + slug)}
            continuity.save(root / 'config/manual-events.json', [partial])
            continuity.save(root / 'events.json', [])
            continuity.save(root / 'supplemental-events.json', [])
            continuity.save(root / 'event-history.json', {'events': [history_row]})
            october.apply(root, today='2026-12-16')
            [current] = continuity.load(root / 'events.json', [])
            [restored_manual] = continuity.load(root / 'config/manual-events.json', [])
            [archive] = continuity.load(root / 'event-history.json', {})['events']
            for restored in (current, restored_manual, archive['event']):
                for field in ('artists', 'officialBill', 'advertisedBilling'):
                    self.assertIn('Tay Stunna', restored[field], field)
                    self.assertEqual(manual[field], restored[field], field)
                for field in ('ticketUrl', 'image', 'doorsTime', 'startTime', 'firstSeen'):
                    self.assertEqual(manual[field], restored[field], field)

    def test_initial_publication_and_provider_reimport(self):
        cases = [
            ('forrest-frank-jesus-generation-world-tour-chicago-2027-07-27',
             'ticketmaster:Z7r9jZ1AAAVqs', 'Forrest Frank w/ Phil Wickham', ['Forrest Frank'],
             ['Forrest Frank', 'Phil Wickham', 'Tauren Wells']),
            ('miles-minnick-christlike-christmas-berkeley-2026-12-17',
             'bandsintown:109295208', 'Tay Stunna at Cornerstone Craft Beer & Live Music', ['Tay Stunna'],
             ['Miles Minnick', 'MikeySoChristian', 'CJ Emulous', 'Lul DreDay', 'Tommy Zuko', 'Tay Stunna']),
        ]
        seeds = {row['id']: row for row in continuity.load(ROOT / 'config/manual-events.json', [])}
        rules = continuity.load(ROOT / continuity.RULES_FILE, {})['merges']
        for slug, source_id, title, provider_artists, bill in cases:
            with self.subTest(slug=slug), tempfile.TemporaryDirectory() as folder:
                root = Path(folder)
                keep_id = 'manual:' + slug
                keep = dict(seeds[slug], id=keep_id)
                groups = [group for group in rules if group['keepId'] == keep_id]
                rule = next(group for group in groups if source_id in group['aliasIds'])
                # Begin with both independent, previously published event URLs.
                alias = {key: keep[key] for key in ('startDate', 'startTime', 'city', 'state', 'venue', 'country')}
                alias.update(id=source_id, title=title, artists=provider_artists, headliner=provider_artists[0],
                             trackedArtist=provider_artists[0])
                old_path = continuity.generated_path(alias)
                state = continuity.empty_state()
                for event, path in ((keep, rule['keepPath']), (alias, old_path)):
                    state['events'][event['id']] = {'path': path, 'sourceIds': [], 'event': event}
                continuity.save(root / continuity.STATE_FILE, state)
                continuity.save(root / continuity.RULES_FILE, {'merges': groups})
                continuity.save(root / 'config/owner-reviewed-roster.json', {'removedArtists': []})
                continuity.save(root / 'event-history.json', {'events': [{'event': keep}, {'event': alias}]})
                history = (root / 'event-history.json').read_bytes()
                self.assertIn(old_path, rule['aliasPaths'])
                with patch.object(owner_roster, 'ROOT', root), patch.object(
                    catalog_removals, 'REVIEW_FILE', root / 'config/review-held-events.json'
                ):
                    for attempt in range(2):
                        continuity.save(root / 'events.json', [keep])
                        continuity.save(root / 'supplemental-events.json', [alias])
                        continuity.prepare(root)
                        for feed in continuity.FEEDS:
                            [event] = continuity.load(root / feed, [])
                            self.assertEqual(keep_id, event['id'])
                            self.assertEqual(keep.get('trackedArtist'), event.get('trackedArtist'))
                            self.assertEqual(keep['headliner'], event['headliner'])
                            self.assertTrue(set(bill).issubset(event['officialBill']))
                            self.assertTrue(set(bill).issubset(event['advertisedBilling']))
                            self.assertTrue(set(provider_artists).issubset(event['artists']))
                            for field in ('address', 'venue', 'officialUrl', 'image', 'startTime', 'firstSeen'):
                                self.assertEqual(keep[field], event[field], field)
                        state = continuity.load(root / continuity.WORK_FILE, {})
                        self.assertNotIn(source_id, state['events'])
                        self.assertIn(source_id, state['events'][keep_id]['sourceIds'])
                        self.assertEqual(rule['keepPath'], state['redirects'][old_path])
                        self.assertEqual(history, (root / 'event-history.json').read_bytes())
                        if attempt == 0:
                            first = state
                        else:
                            self.assertEqual(first, state)
                        continuity.persist(root, root / continuity.WORK_FILE)
