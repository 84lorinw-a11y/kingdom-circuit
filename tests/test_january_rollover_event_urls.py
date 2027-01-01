"""Retain both original concert links across the January 1 Reach refresh."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import url_continuity as urls


ATL = 'official:d04e73a491202b0825a9'
ATL_IMPORT = 'official:d68da86cd9cd6e3c0096'
JAM = 'manual:winter-jam-2027-st-louis-mo-2027-02-20'
JAM_IMPORT = 'official:6f8e9ac0a8b7ca8c14f8'
ORIGINAL = {
    ATL: '/event/1k-phew-live-at-tbd-2027-02-12-atlanta-4f6806/',
    JAM: '/event/winter-jam-2027-2027-02-20-st-louis-5df117/',
}
ATLANTA = dict(id=ATL, title='1K Phew — Live at TBD', startDate='2027-02-12',
               venue='TBD', city='Atlanta', state='GA', country='US', artists=['1K Phew'],
               firstSeen='2026-12-24T12:54:26Z', status='scheduled',
               ticketUrl='https://www.bandsintown.com/e/1041340211')
WINTER = dict(id=JAM, title='Winter Jam 2027', startDate='2027-02-20',
              venue='The Family Arena', city='St. Louis', state='MO', country='US',
              artists=['Andy Mineo', 'Wordsplayed', 'CJ Emulous'], startTime='18:00',
              firstSeen='2026-10-27T22:10:17.394297+00:00', status='scheduled',
              officialUrl='https://jamtour.com/02-20-St-Louis.html')
REACH = dict(id=JAM_IMPORT, title='Andy Mineo — Live at The Family Arena',
             startDate='2027-02-20', venue='The Family Arena', city='Saint Charles',
             state='MO', country='US', artists=['Andy Mineo'], status='scheduled',
             firstSeen='2027-01-01T11:21:06Z', ticketUrl='https://www.bandsintown.com/t/1041389054')


class JanuaryEventURLs(unittest.TestCase):
    def test_rollover_and_reimport_keep_original_pages_and_discovery_dates(self):
        groups = [g for g in urls.load(ROOT / urls.RULES_FILE, {})['merges']
                  if g['keepId'] in ORIGINAL]
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            imports = [dict(ATLANTA, id=ATL_IMPORT), REACH]
            history = [ATLANTA, WINTER, *imports]
            urls.save(root / 'event-history.json', {'events': [{'event': r} for r in history]})
            before = (root / 'event-history.json').read_bytes()
            state = urls.empty_state()
            for row in (ATLANTA, WINTER):
                state['events'][row['id']] = dict(path=urls.generated_path(row), event=row, sourceIds=[])
            batches = [[ATLANTA, WINTER], [*imports, WINTER], [WINTER, *imports]]
            for attempt, rows in enumerate(batches):
                day = '2027-01-01' if attempt else '2026-12-31'
                # The second importer replaced Atlanta's original ID and added
                # a second copy of Winter Jam during the January 1 publication.
                if attempt == 1:
                    urls.save(root / urls.RULES_FILE, {'merges': groups})
                    for row in imports:
                        state['events'][row['id']] = dict(path=urls.generated_path(row), event=row, sourceIds=[])
                urls.save(root / urls.STATE_FILE, state)
                urls.save(root / 'events.json', rows)
                urls.save(root / 'supplemental-events.json', [])
                urls.prepare(root)
                published = {r['id']: r for r in urls.load(root / 'events.json', [])}
                self.assertEqual(2, len(urls.load(root / 'events.json', [])), day)
                self.assertEqual(set(ORIGINAL), set(published), day)
                state = urls.load(root / urls.WORK_FILE, {})
                site = root / f'site-{attempt}'
                for event, imported in zip([ATLANTA, WINTER], imports):
                    key = event['id']
                    self.assertEqual(ORIGINAL[key], state['events'][key]['path'])
                    for field, value in event.items():
                        self.assertEqual(value, published[key].get(field), (day, field))
                    if attempt:
                        self.assertEqual(ORIGINAL[key], state['redirects'][urls.generated_path(imported)])
                    path = urls.target_file(site, ORIGINAL[key])
                    path.parent.mkdir(parents=True)
                    path.write_text(f'<html><head><title>Concert</title><link rel="canonical" '
                                    f'href="{urls.ORIGIN}{ORIGINAL[key]}"></head>'
                                    '<body><main><h1>Concert</h1>Scheduled</main></body></html>')
                urls.finalize(root, site, day)
                for key, imported in zip([ATL, JAM], imports):
                    self.assertIn('Scheduled', urls.target_file(site, ORIGINAL[key]).read_text())
                    if not attempt:
                        continue
                    alias = urls.generated_path(imported)
                    facts = urls.PageFacts(urls.target_file(site, alias).read_text())
                    self.assertEqual('0; url=' + urls.ORIGIN + ORIGINAL[key], facts.refresh)
                    self.assertEqual(urls.ORIGIN + ORIGINAL[key], facts.canonical)
                    self.assertNotIn(alias, (site / 'sitemap.xml').read_text())
                self.assertEqual(before, (root / 'event-history.json').read_bytes())

    def test_unrelated_sessions_keep_their_own_identity(self):
        groups = [g for g in urls.load(ROOT / urls.RULES_FILE, {})['merges']
                  if g['keepId'] in ORIGINAL]
        other = dict(ATLANTA, id='official:separate-session', startDate='2027-02-13',
                     ticketUrl='https://example.org/different-show')
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            urls.save(root / urls.RULES_FILE, {'merges': groups})
            urls.save(root / 'events.json', [ATLANTA, other, WINTER, REACH])
            urls.save(root / 'supplemental-events.json', [])
            urls.prepare(root)
            self.assertEqual({ATL, JAM, other['id']}, {r['id'] for r in urls.load(root / 'events.json', [])})
