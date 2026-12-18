"""A provider opening time must not revive the postponed Miami concert."""
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import add_past_show_archives as archives
from apply_sep13_requested_events import UPSERTS
import build_seo_site as builder
import catalog_removals
import owner_roster
import url_continuity as continuity


class MiamiPostponementTests(unittest.TestCase):
    def test_provider_reimport_and_archive_rollover(self):
        slug = 'jimmy-rock-worship-wawa-miami-2026'
        show = dict(UPSERTS[slug], id='manual:' + slug)
        original = '/event/jimmy-rock-s-rave-and-worship-the-worship-wawa-2026-12-18-miami-17834a/'
        opening = dict(id='bandsintown:1041193606', title='JIMMY ROCK at 1815 NW N River Dr',
                       artists=['JIMMY ROCK'], headliner='JIMMY ROCK', startDate='2026-12-18',
                       city='Miami', state='FL', country='US', venue='1815 NW N River Dr',
                       startTime='17:00', status='scheduled', confidence='medium',
                       sources=[{'authority': 'artist_calendar'}],
                       ticketUrl='https://www.bandsintown.com/e/1041193606')
        provider_path = continuity.generated_path(opening)
        self.assertEqual('/event/jimmy-rock-at-1815-nw-n-river-dr-2026-12-18-miami-04b584/', provider_path)
        rules = continuity.load(ROOT / continuity.RULES_FILE, {})['merges']
        group, = [g for g in rules if g['keepId'] == show['id'] and opening['id'] in g['aliasIds']]
        self.assertEqual(original, group['keepPath'])
        self.assertIn(provider_path, group['aliasPaths'])
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            self.enterContext(patch.object(owner_roster, 'ROOT', root))
            self.enterContext(patch.object(catalog_removals, 'REVIEW_FILE', root / 'config/review-held-events.json'))
            state = continuity.empty_state()
            for event, path in ((show, original), (opening, provider_path)):
                state['events'][event['id']] = {'path': path, 'sourceIds': [], 'event': event}
            continuity.save(root / continuity.STATE_FILE, state)
            continuity.save(root / continuity.RULES_FILE, {'merges': [group]})
            continuity.save(root / 'config/owner-reviewed-roster.json', {'removedArtists': []})
            history = root / 'event-history.json'
            continuity.save(history, {'events': [
                {'event': show, 'firstSeenOnCalendar': '2026-08-09T00:00:00Z', 'observedOnOrAfterEventDate': True},
                {'event': opening, 'firstSeenOnCalendar': '2026-12-18T11:51:51Z', 'observedOnOrAfterEventDate': True}
            ]})
            before = history.read_bytes()
            for day in ('2026-12-18', '2026-12-19'):
                with self.subTest(day=day), patch.dict(os.environ, {'KC_CATALOG_DAY': day}):
                    continuity.save(root / 'events.json', [show] if day == '2026-12-18' else [])
                    continuity.save(root / 'supplemental-events.json', [opening])
                    continuity.prepare(root)
                    current, = continuity.load(root / 'supplemental-events.json', [])
                    self.assertEqual(show['id'], current['id'])
                    self.assertEqual('postponed', current['status'])
                    self.assertFalse(builder.scheduled(current))
                    self.assertFalse(current.get('ticketUrl'))
                    self.assertEqual('19:30', current['startTime'])
                    state = continuity.load(root / continuity.WORK_FILE, {})
                    self.assertEqual(original, state['events'][show['id']]['path'])
                    self.assertNotIn(opening['id'], state['events'])
                    self.assertEqual(original, state['redirects'][provider_path])
                    self.assertEqual(original, state['redirects'][show['legacyEventPaths'][0]])
                    selected, _ = archives.load_events(root)
                    self.assertEqual([show], selected)
                    self.assertEqual('Postponed', archives.archive_status(selected[0]))
                    self.assertEqual(before, history.read_bytes())
                    continuity.persist(root, root / continuity.WORK_FILE)
