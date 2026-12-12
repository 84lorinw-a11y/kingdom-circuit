import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from build_seo_site import merge_events
from catalog_removals import apply, removed_artist, removed_event, withheld_event
from permanent_state_pages import eligible
from run_bandsintown_refresh import retained_missing
from url_continuity import source_events


class OwnerRejectedOccurrenceTests(unittest.TestCase):
    def rejected(self):
        return [
            dict(id='provider:praise-party', title='Praise Party: Skate Night Edition',
                 startDate='2026-11-11', city='Newark', state='NJ', country='US',
                 venue='Branch Brook Park Roller Skating Center', artists=['DJ Mar'],
                 officialUrl='https://posh.vip/e/praise-party-skate-night-edition'),
            dict(id='provider:big-igloo', title='Big Igloo presents B-SHOC',
                 startDate='2026-11-15', city='Kearney', state='NE', country='US',
                 venue='Merryman Performing Arts Center', artists=['B-SHOC'],
                 officialUrl='https://merrymancenter.org/events/b-shoc/'),
        ]

    def test_december_7_editorial_review_excludes_only_the_reviewed_bookings(self):
        for day, provider_id, source in (
            ('2026-12-18', '1041116185', 'https://www.instagram.com/p/Dgf54LiPIYe/'),
            ('2027-01-19', '1040924210', 'https://www.itickets.com/events/487874'),
            ('2027-01-20', '1041048005', 'https://www.itickets.com/events/487967'),
            ('2027-01-21', '1040923712', 'https://www.itickets.com/events/487875'),
        ):
            for identity in (
                {'id': 'manual:bandsintown:' + provider_id},
                {'officialUrl': 'https://www.bandsintown.com/e/' + provider_id + '-show'},
                {'ticketUrl': source + '?ref=venue'},
            ):
                with self.subTest(day=day, identity=identity):
                    self.assertTrue(removed_event({'startDate': day, **identity}))
                    self.assertFalse(removed_event({'startDate': '2027-02-26', **identity}))
        for artist in ('mica', 'Jackie Hill Perry'):
            self.assertFalse(removed_event({'startDate': '2027-01-20', 'artists': [artist],
                                            'title': 'Concert', 'id': 'different-booking'}))

    def test_egr_schedule_conflict_is_specific_to_the_jamestown_occurrence(self):
        original = {'startDate': '2026-12-12', 'city': 'Jamestown', 'state': 'ND',
                    'artists': ['EGR'], 'officialUrl': 'https://www.instagram.com/p/DboKM3GJM4A/'}
        for prefix in ('', 'manual:'):
            jamestown = dict(original, id=prefix + 'egr-2026-12-12-jamestown-nd')
            self.assertTrue(removed_event(jamestown))
            self.assertFalse(removed_event(dict(jamestown, startDate='2027-02-01')))
        fargo = dict(original, id='manual:egr-2026-12-11-fargo-nd', city='Fargo',
                     startDate='2026-12-11')
        self.assertFalse(removed_event(fargo))
        self.assertFalse(removed_event(dict(original, id='another-occurrence', city='Fargo')))

    def reup(self):
        return dict(id='provider:re-up', title='The Re-Up Hemet',
                    startDate='2027-02-20', city='Hemet', state='CA', country='US',
                    venue='Living Way Hemet', artists=['even bkim', 'DJ Shondo'],
                    officialUrl='https://www.kingdomtix.org/events/1ee1aa0a-f1c7-472e-9b04-f3bb56d79cbc')

    def sacramento(self):
        return dict(id='manual:hookd-on-god-sacramento-2026-11-20',
                    title='Hook’d On God', startDate='2026-11-20', startTime='20:00',
                    timezone='America/Los_Angeles', city='Sacramento', state='CA',
                    country='US', address='7833 Center Pkwy',
                    artists=['KC and the Kingdom'], advertisedBilling=['KC and the Kingdom'],
                    speakers=['Sevin'], musicConfirmed=True, status='scheduled',
                    officialUrl='https://www.hookdonlifecoaching.com/events')

    def test_exact_links_survive_provider_reimports_and_url_tracking(self):
        for original in self.rejected():
            before = copy.deepcopy(original)
            for field in ('officialUrl', 'ticketUrl', 'registrationUrl'):
                for url in (original['officialUrl'],
                            original['officialUrl'].rstrip('/') + '/?ref=calendar#tickets',
                            original['officialUrl'].replace('https://', 'http://')):
                    row = {**original, 'id': 'reimported', 'officialUrl': '', field: url}
                    with self.subTest(date=row['startDate'], field=field, url=url):
                        self.assertTrue(withheld_event(row))
                        self.assertTrue(removed_event(row))
            self.assertEqual(original, before)

    def test_approved_reup_accepts_the_organizer_and_both_provider_records(self):
        original = self.reup()
        self.assertFalse(removed_event(original))
        for provider_id in ('108711786', '109041557'):
            variants = [
                dict(id='bandsintown:' + provider_id),
                dict(id='manual:bandsintown:' + provider_id),
                dict(bandsintownEventId=provider_id),
                dict(bandsintownEventId=int(provider_id)),
            ]
            for kind in ('e', 't'):
                for host in ('bandsintown.com', 'www.bandsintown.com'):
                    variants.append(dict(ticketUrl=f'https://{host}/{kind}/{provider_id}-the-re-up/?ref=calendar'))
            for fields in variants:
                row = {**original, 'officialUrl': '', **fields}
                with self.subTest(fields=fields):
                    self.assertFalse(removed_event(row))

    def test_winterslam_keeps_the_evening_show_with_the_same_halftime_artists(self):
        day = {'id': 'winterslam-toyalove-2026-12-05', 'startDate': '2026-12-05',
               'artists': ['DKG Kie', 'Yung Kriss']}
        self.assertTrue(removed_event(day))
        self.assertTrue(removed_event({**day, 'id': 'manual:' + day['id']}))
        self.assertTrue(removed_event({**day, 'id': 'provider:day',
                                       'officialUrl': 'https://www.instagram.com/p/Df0kxhHDe0S/?ref=ig'}))
        evening = {**day, 'id': 'manual:winterslam-sneakerball-morrow-2026-12-05',
                   'city': 'Morrow', 'officialUrl': 'https://posh.vip/e/winterslam-sneakerball-'}
        self.assertFalse(removed_event(evening))
        self.assertFalse(removed_event({**day, 'startDate': '2027-12-05'}))

    def test_dates_and_other_same_artist_performances_remain_eligible(self):
        for event in self.rejected():
            self.assertFalse(removed_event({**event, 'startDate': '2027-11-11'}))
            # Names, title and locality alone do not identify a rejected occurrence.
            other = {**event, 'id': 'different-event', 'officialUrl': 'https://example.org/other-concert'}
            self.assertFalse(removed_event(other))
            for name in event['artists']:
                self.assertFalse(removed_artist(name))
        approved = self.sacramento()
        self.assertFalse(removed_event(approved))
        self.assertTrue(eligible(approved))
        self.assertEqual(merge_events([approved], []), [approved])

    def test_similar_urls_and_untrusted_host_variants_do_not_match(self):
        for event in self.rejected():
            exact = event['officialUrl'].rstrip('/')
            authority, path = exact.split('://', 1)[1].split('/', 1)
            urls = [
                exact + '-other', exact + '/different-event',
                f'https://{authority}.example.org/{path}',
                f'https://{authority}@example.org/{path}',
                f'https://user@{authority}/{path}',
                f'https://{authority}:8443/{path}',
                f'https://{authority}:invalid/{path}',
                f'ftp://{authority}/{path}',
                f'https://{authority}/\n{path}',
                f'https://[invalid/{path}',
            ]
            for url in urls:
                with self.subTest(url=url):
                    self.assertFalse(removed_event({**event, 'officialUrl': url}))
        for url in ('https://bandsintown.com/e/10411161850',
                    'https://bandsintown.com/e/1041116185-other-event/elsewhere',
                    'https://bandsintown.com.example.org/e/1041116185',
                    'https://bandsintown.com/e/1041116185/another-event'):
            self.assertFalse(removed_event({'startDate': '2026-12-18', 'officialUrl': url}))

    def test_source_refresh_and_final_projections_exclude_only_reviewed_events(self):
        rejected, approved = self.rejected(), self.sacramento()
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            (root / 'config').mkdir()
            for name in ('events.json', 'supplemental-events.json', 'config/manual-events.json'):
                (root / name).write_text(json.dumps([*rejected, approved]))
            (root / 'event-history.json').write_text(json.dumps({'events': [
                {'event': event} for event in [*rejected, approved]]}))
            # The final publication projection blocks reimports before source cleanup.
            self.assertEqual(merge_events(rejected, [approved]), [approved])
            self.assertTrue(all(not eligible(row) for row in rejected))
            self.assertEqual(source_events(root), [approved] * 4)
            for row in rejected:
                self.assertIsNone(retained_missing(row, '2026-11-07', set(), lambda value: value))
            apply(root)
            for name in ('events.json', 'supplemental-events.json', 'config/manual-events.json'):
                self.assertEqual(json.loads((root / name).read_text()), [approved])
            self.assertEqual(json.loads((root / 'event-history.json').read_text()),
                             {'events': [{'event': approved}]})
            once = {p: p.read_bytes() for p in root.rglob('*.json')}
            apply(root)
            self.assertEqual(once, {p: p.read_bytes() for p in once})


if __name__ == '__main__':
    unittest.main()
