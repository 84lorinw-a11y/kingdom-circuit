"""New artist-calendar IDs must not split already reviewed concerts."""
import copy
import datetime as dt
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import catalog_removals as catalog
import url_continuity as continuity

FIXTURE = json.loads((ROOT / 'tests/fixtures/dec11-reviewed-provider-duplicates.json').read_text())
EVENTS = {event['id']: event for event in FIXTURE['events']}
PAIRS = (
    ('bandsintown:109149445', 'bandsintown:1041215640'),
    ('manual:wont-he-do-it-el-paso-2027-02-19', 'bandsintown:1041216075'),
)


class DecemberArtistCalendarIdentityTests(unittest.TestCase):
    def fixture(self, root, keep, alias):
        rules = json.loads((ROOT / continuity.RULES_FILE).read_text())
        group = next(item for item in rules['merges'] if item['keepId'] == keep)
        self.assertTrue(group['identityOnly'])
        self.assertIn(alias, group['aliasIds'])
        continuity.save(root / continuity.RULES_FILE, {'merges': [group]})
        state = continuity.empty_state()
        for event_id, path in ((keep, group['keepPath']), (alias, continuity.generated_path(EVENTS[alias]))):
            state['events'][event_id] = {'path': path, 'sourceIds': [], 'event': copy.deepcopy(EVENTS[event_id])}
        continuity.save(root / continuity.STATE_FILE, state)
        continuity.save(root / 'event-history.json', {'events': [{'event': EVENTS[keep]}, {'event': EVENTS[alias]}]})
        return group, (root / 'event-history.json').read_bytes()

    def assert_facts(self, actual, keep):
        for key, value in EVENTS[keep].items():
            self.assertEqual(value, actual.get(key), key)
        if keep == 'bandsintown:109149445':
            self.assertEqual('15:00', actual['startTime'])
            self.assertNotIn('endTime', actual)
            self.assertIn('Childlike CiCi', actual['artists'])
        else:
            self.assertEqual('18:00', actual['startTime'])
            self.assertEqual('2027-02-20', actual['endDate'])
            self.assertIn('His performance day and time have yet to be announced.',
                          actual['scheduleDetails'][1]['text'])

    def test_current_and_repeated_reimports_keep_every_reviewed_fact(self):
        for keep, alias in PAIRS:
            with self.subTest(keep=keep), tempfile.TemporaryDirectory() as directory:
                root = Path(directory); group, history = self.fixture(root, keep, alias)
                with patch.object(catalog, 'REVIEW_FILE', root / 'config/review-held-events.json'):
                    for _ in range(2):
                        continuity.save(root / 'events.json', [EVENTS[alias]])
                        continuity.save(root / 'supplemental-events.json', [EVENTS[keep]])
                        continuity.prepare(root)
                        for name in continuity.FEEDS:
                            rows = continuity.load(root / name, [])
                            self.assertEqual(1, len(rows)); self.assert_facts(rows[0], keep)
                            self.assertIn(alias, rows[0]['mergedFromIds'])
                        state = continuity.load(root / continuity.WORK_FILE, {})
                        self.assertEqual(group['keepPath'], state['events'][keep]['path'])
                        self.assertEqual(group['keepPath'], state['redirects'][continuity.generated_path(EVENTS[alias])])
                        self.assertNotIn(alias, state['events'])
                        self.assertEqual(history, (root / 'event-history.json').read_bytes())
                        continuity.persist(root, root / continuity.WORK_FILE)

    def test_alias_only_reimport_uses_reviewed_survivor_without_copying_provider_time(self):
        for keep, alias in PAIRS:
            with self.subTest(keep=keep), tempfile.TemporaryDirectory() as directory:
                root = Path(directory); _, history = self.fixture(root, keep, alias)
                continuity.save(root / 'events.json', [EVENTS[alias]])
                continuity.save(root / 'supplemental-events.json', [])
                with patch.object(catalog, 'REVIEW_FILE', root / 'config/review-held-events.json'):
                    continuity.prepare(root)
                rows = continuity.load(root / 'events.json', [])
                self.assertEqual(1, len(rows)); self.assert_facts(rows[0], keep)
                self.assertEqual(history, (root / 'event-history.json').read_bytes())

    def test_unreviewed_distinct_session_is_not_merged(self):
        for keep, alias in PAIRS:
            with self.subTest(keep=keep), tempfile.TemporaryDirectory() as directory:
                root = Path(directory); self.fixture(root, keep, alias)
                other = dict(EVENTS[alias], id='unreviewed:later-session', title='Separate late session',
                             startTime='23:00', officialUrl='https://example.test/separate',
                             ticketUrl='https://example.test/separate', sources=[])
                continuity.save(root / 'events.json', [EVENTS[alias], other])
                continuity.save(root / 'supplemental-events.json', [EVENTS[keep]])
                with patch.object(catalog, 'REVIEW_FILE', root / 'config/review-held-events.json'):
                    continuity.prepare(root)
                rows = continuity.load(root / 'events.json', [])
                self.assertEqual({keep, other['id']}, {event['id'] for event in rows})
                retained = next(event for event in rows if event['id'] == other['id'])
                self.assertEqual('23:00', retained['startTime'])

    def test_published_alias_redirects_and_canonical_page_remains_unchanged(self):
        for keep, alias in PAIRS:
            with self.subTest(keep=keep), tempfile.TemporaryDirectory() as directory:
                root = Path(directory); group, history = self.fixture(root, keep, alias)
                continuity.save(root / 'events.json', [EVENTS[alias]])
                continuity.save(root / 'supplemental-events.json', [EVENTS[keep]])
                with patch.object(catalog, 'REVIEW_FILE', root / 'config/review-held-events.json'):
                    continuity.prepare(root)
                    site = root / '_site'; target = continuity.target_file(site, group['keepPath'])
                    target.parent.mkdir(parents=True)
                    content = ('<html><head><title>Reviewed concert</title><link rel="canonical" href="' +
                               continuity.ORIGIN + group['keepPath'] + '"></head><body><main><h1>Reviewed concert</h1>'
                               '<p>Verified schedule and approved flyer remain here.</p></main></body></html>')
                    target.write_text(content)
                    continuity.finalize(root, site, '2026-12-11')
                facts = continuity.PageFacts(continuity.target_file(site, continuity.generated_path(EVENTS[alias])).read_text())
                self.assertEqual('0; url=' + continuity.ORIGIN + group['keepPath'], facts.refresh)
                self.assertEqual(continuity.ORIGIN + group['keepPath'], facts.canonical)
                self.assertEqual(content, target.read_text())
                self.assertEqual(history, (root / 'event-history.json').read_bytes())
                self.assertNotIn(continuity.generated_path(EVENTS[alias]), (site / 'sitemap.xml').read_text())


if __name__ == '__main__':
    unittest.main()
