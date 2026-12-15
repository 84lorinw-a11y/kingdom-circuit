"""Keep original concert pages when Reach's two calendars rotate source IDs."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import url_continuity as continuity

EVENTS = json.loads((ROOT / 'tests/fixtures/dec15-reviewed-reach-cards.json').read_text())
PAIRS = (
    ('manual:rock-the-universe-orlando-2027', 'official:43efdc42cce513805331'),
    ('manual:wont-he-do-it-el-paso-2027-02-19', 'official:28f81bdfaa8f3ff3fe3b'),
)


class ReviewedReachCardTests(unittest.TestCase):
    def setUp(self):
        self.events = {e['id']: e for e in EVENTS}
        self.groups = {g['keepId']: g for g in
                       continuity.load(ROOT / continuity.RULES_FILE, {})['merges']}

    def test_published_and_reimported_ids_share_original_page_and_date(self):
        for keep, alias in PAIRS:
            with self.subTest(keep=keep), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                survivor, official = self.events[keep], self.events[alias]
                group = self.groups[keep]
                self.assertIn(alias, group['aliasIds'])
                self.assertIn(continuity.generated_path(official), group['aliasPaths'])
                continuity.save(root / continuity.RULES_FILE, {'merges': [group]})
                continuity.save(root / 'event-history.json', {'events': [
                    {'event': survivor}, {'event': official}]})
                history = (root / 'event-history.json').read_bytes()
                state = continuity.empty_state()
                for e in (survivor, official):
                    state['events'][e['id']] = {'path': continuity.generated_path(e),
                                                'sourceIds': [], 'event': e}
                continuity.save(root / continuity.STATE_FILE, state)
                rotated = dict(official, id='official:alternate-calendar-card')
                for incoming in (official, rotated, rotated):
                    continuity.save(root / 'events.json', [incoming])
                    continuity.save(root / 'supplemental-events.json', [survivor])
                    continuity.prepare(root)
                    saved = continuity.load(root / continuity.WORK_FILE, {})
                    self.assertEqual({keep}, set(saved['events']))
                    self.assertEqual(group['keepPath'], saved['events'][keep]['path'])
                    self.assertEqual(group['keepPath'],
                                     saved['redirects'][continuity.generated_path(incoming)])
                    for name in continuity.FEEDS:
                        [observed] = continuity.load(root / name, [])
                        for field in ('id', 'startDate', 'endDate', 'startTime', 'artists',
                                      'scheduleDetails', 'ticketUrl'):
                            self.assertEqual(survivor.get(field), observed.get(field), field)
                        self.assertEqual(official['firstSeen'], observed['firstSeen'])
                    continuity.save(root / continuity.STATE_FILE, saved)
                self.assertEqual(history, (root / 'event-history.json').read_bytes())

    def test_different_event_session_and_provider_stay_separate(self):
        for keep, alias in PAIRS:
            canonical, original = self.events[keep], self.events[alias]
            card = self.groups[keep]['reachCard']
            for difference in ({'startDate': '2027-01-24'}, {'startTime': '22:00'},
                               {'endDate': '2027-03-01'}, {'venue': 'Second venue'},
                               {'artists': ['Another performer']}, {'status': 'cancelled'},
                               {'sources': []}, {'sources': None}, {'sources': [None, 'unverified']},
                               {'artists': None}, {'ticketUrl': 'https://www.bandsintown.com/e/1041216076'},
                               {'title': 'Additional late session'}, {'city': 'Another city'}):
                with self.subTest(keep=keep, difference=difference):
                    self.assertFalse(continuity.reviewed_reach_card(
                        dict(original, **difference), canonical, card))
