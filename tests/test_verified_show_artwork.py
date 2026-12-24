import copy
import json
import sys
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import apply_verified_show_artwork as artwork


class VerifiedShowArtworkTests(unittest.TestCase):
    def test_withheld_alias_needs_no_canonical_and_cannot_restore_history(self):
        from build_seo_site import merge_events
        incoming = dict(id='official:540ae4cdd11793a36815', title='1K Phew at TBD',
                        startDate='2027-02-13', venue='TBD', city='Atlanta', state='GA',
                        country='US', artists=['1K Phew'], status='scheduled')
        canonical = dict(incoming, id='bandsintown:1040595947',
                         venue='Peachtree Ridge High School', city='Suwanee')
        for history in ([], [{'event': canonical, 'firstSeenOnCalendar': '2026-09-01'}]):
            with self.subTest(retained=bool(history)):
                feeds = {'events.json': [copy.deepcopy(incoming)]}
                before_feeds, before_history = copy.deepcopy(feeds), copy.deepcopy(history)
                self.assertEqual(0, artwork.reconcile_provider_duplicates(feeds, history))
                self.assertEqual(before_feeds, feeds)
                self.assertEqual(before_history, history)
                self.assertEqual([], merge_events(feeds['events.json'], []))

    def test_withheld_occurrence_does_not_bypass_other_missing_canonical_guards(self):
        for alias, day in (('official:540ae4cdd11793a36815', '2027-02-14'),
                           ('official:b240438b7b7f8a82189d', '2027-02-20')):
            with self.subTest(alias=alias, day=day):
                row = dict(id=alias, title='1K Phew', startDate=day, venue='TBD',
                           city='Atlanta', state='GA', artists=['1K Phew'])
                feeds = {'events.json': [row]}
                before = copy.deepcopy(feeds)
                with self.assertRaisesRegex(ValueError, 'missing reviewed record'):
                    artwork.reconcile_provider_duplicates(feeds)
                self.assertEqual(before, feeds)

    def test_reviewed_new_york_ignition_still_reconciles_beside_withheld_atlanta(self):
        from build_seo_site import merge_events
        held = dict(id='official:540ae4cdd11793a36815', title='1K Phew at TBD',
                    startDate='2027-02-13', venue='TBD', city='Atlanta', state='GA', artists=['1K Phew'])
        reviewed = dict(id='bandsintown:1040597655', title='1K Phew at Ignition New York',
                        startDate='2027-02-20', venue='Calvary Baptist Church NYC',
                        city='New York', state='NY', country='US', artists=['1K Phew'])
        incoming = dict(reviewed, id='official:b240438b7b7f8a82189d', venue='TBD')
        feeds = {'events.json': [held, incoming], 'supplemental-events.json': [reviewed]}
        history = [{'event': copy.deepcopy(held)}]
        before = copy.deepcopy(history)
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds, history))
        published = merge_events(*feeds.values())
        self.assertEqual(['bandsintown:1040597655'], [row['id'] for row in published])
        self.assertEqual('Calvary Baptist Church NYC', published[0]['venue'])
        self.assertEqual(before, history)

    def test_philadelphia_ticketmaster_import_keeps_reviewed_concert_and_billing(self):
        from build_seo_site import event_path, merge_events
        reviewed = dict(id="bandsintown:109165412", title="Alex Jean at Underground Arts",
                        venue="Underground Arts", city="Philadelphia", state="PA", country="US",
                        startDate="2026-12-27", startTime="20:00", doorsTime="19:00",
                        artists=["Alex Jean"], advertisedBilling=["Alex Jean", "Reece"],
                        firstSeen="2026-11-17")
        ticket = dict(id="ticketmaster:Z7r9jZ1AAANq6", title="Alex Jean - Ages 21+",
                      venue=reviewed["venue"], city=reviewed["city"], state="PA", country="US",
                      startDate=reviewed["startDate"], startTime="20:00", artists=["Alex Jean"],
                      firstSeen="2026-12-02")
        ticket_path = event_path(ticket)
        feeds = {"events.json": [ticket], "supplemental-events.json": [copy.deepcopy(reviewed)]}
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds))
        show, = merge_events(*feeds.values())
        for field in ("id", "title", "firstSeen", "doorsTime", "advertisedBilling"):
            self.assertEqual(reviewed[field], show[field], field)
        self.assertIn(ticket_path, show["legacyEventPaths"])
        self.assertEqual(event_path(reviewed), event_path(show))

    def unity_orlando_records(self):
        canonical = dict(id='bandsintown:109072940', title='UNITY POP-UP TOUR',
                         startDate='2026-11-14', startTime='11:00',
                         venue='Grace Bible Church of Central Florida',
                         address='801 Dorscher Rd', city='Orlando', state='FL',
                         artists=['Issac Mansfield', 'GIOVANI', 'SYL noiZ'],
                         status='scheduled', timezone='America/New_York',
                         firstSeen='2026-10-25',
                         ticketUrl='https://www.eventbrite.com/e/unity-pop-up-tour-orlando-tickets-2003836750663',
                         sources=[{'name': 'Reviewed organizer listing'}])
        artwork.patch_event(canonical)
        incoming = dict(canonical, id='bandsintown:109044233',
                        title='SYL noiZ at Grace Bible Church of Central Florida',
                        artists=['SYL noiZ'], firstSeen='2026-11-09',
                        image='assets/artists/syl-noiz-official-portrait-nov9.jpg',
                        sources=[{'name': 'SYL noiZ artist calendar'}])
        return canonical, incoming

    def test_unity_partial_provider_bill_preserves_reviewed_identity_flyer_and_url(self):
        from build_seo_site import event_path, merge_events
        canonical, incoming = self.unity_orlando_records()
        alias_path, canonical_path = event_path(incoming), event_path(canonical)
        unrelated = dict(incoming, id='unreviewed-evening-performance', startTime='19:00')
        feeds = {'events.json': [],
                 'supplemental-events.json': [incoming, copy.deepcopy(canonical), unrelated]}
        # The public builder otherwise selects the earlier provider identity and
        # absorbs only artists, which loses the required official artwork pin.
        self.assertNotIn(canonical['id'], {r['id'] for r in merge_events(*feeds.values())})
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds))
        merged = merge_events(*feeds.values())
        self.assertEqual([canonical['id'], unrelated['id']], [r['id'] for r in merged])
        kept = merged[0]
        for key in ('title', 'startDate', 'startTime', 'venue', 'address', 'city',
                    'state', 'artists', 'timezone', 'firstSeen', 'ticketUrl',
                    'image', 'imageType', 'advertisedBilling'):
            self.assertEqual(canonical[key], kept[key], key)
        self.assertEqual(canonical_path, event_path(kept))
        self.assertIn(alias_path, kept['legacyEventPaths'])
        self.assertIn('bandsintown:109044233', kept['mergedFromIds'])
        self.assertIn({'name': 'SYL noiZ artist calendar'}, kept['sources'])
        self.assertEqual(unrelated, feeds['supplemental-events.json'][1])
        once = copy.deepcopy(feeds)
        self.assertEqual(0, artwork.reconcile_provider_duplicates(feeds))
        self.assertEqual(once, feeds)

    def test_unity_partial_bill_alias_rejects_changed_performance_or_unreviewed_artist(self):
        canonical, incoming = self.unity_orlando_records()
        for change in ({'startDate': '2026-11-15'}, {'startTime': '19:00'},
                       {'venue': 'Another venue'}, {'city': 'Kissimmee'},
                       {'state': 'GA'}, {'artists': ['Another artist']}):
            with self.subTest(change=change):
                feeds = {'primary': [dict(incoming, **change)],
                         'reviewed': [copy.deepcopy(canonical)]}
                before = copy.deepcopy(feeds)
                with self.assertRaisesRegex(ValueError, 'identity conflict'):
                    artwork.reconcile_provider_duplicates(feeds)
                self.assertEqual(before, feeds)

    def test_daniel_launch_title_is_corrected_without_overwriting_a_later_venue(self):
        old = dict(id='bandsintown:109121424', startDate='2026-11-19',
                   venue="Until It Doesn't Launch Event - Montreal, New Speak")
        artwork.patch_event(old)
        self.assertEqual(old['venue'], 'Newspeak')
        moved = dict(old, venue='New confirmed venue')
        artwork.patch_event(moved)
        self.assertEqual(moved['venue'], 'New confirmed venue')

    def test_liberty_partial_provider_bill_keeps_verified_opener_without_merging_other_show(self):
        canonical = dict(id='bandsintown:108881783', title='Hulvey at Vines Center',
                         startDate='2026-11-06', startTime='20:00', venue='Vines Center',
                         city='Lynchburg', state='VA', artists=['Hulvey', "Torey D'Shaun"])
        incoming = dict(canonical, id='official:82953bf17964628bbd9b', artists=['Hulvey'])
        feeds = {'primary': [copy.deepcopy(incoming)], 'reviewed': [copy.deepcopy(canonical)]}
        artwork.reconcile_provider_duplicates(feeds)
        self.assertEqual(['Hulvey', "Torey D'Shaun"], feeds['primary'][0]['artists'])
        self.assertEqual(canonical['id'], feeds['primary'][0]['id'])
        for change in ({'venue': 'Another venue'}, {'startDate': '2026-11-07'},
                       {'artists': ['Unrelated artist']}):
            with self.assertRaisesRegex(ValueError, 'identity conflict'):
                artwork.reconcile_provider_duplicates({'primary': [dict(incoming, **change)],
                                                       'reviewed': [copy.deepcopy(canonical)]})

    def test_sony_hall_ticketmaster_alias_preserves_verified_flyer_and_age(self):
        from build_seo_site import event_path
        reviewed = dict(id='manual:alex-jean-sony-hall-new-york-2026-12-28',
                        title='Alex Jean — The Welcome Home Tour',
                        startDate='2026-12-28', startTime='20:00',
                        venue='Sony Hall', city='New York', state='NY',
                        artists=['Alex Jean'], advertisedBilling=['Alex Jean', 'Reece'],
                        firstSeen='2026-10-30T14:59:28Z',
                        image='assets/events/alex-jean-welcome-home-tour-2026-legs-1-2.jpg',
                        imageType='event_artwork')
        ticketmaster = dict(reviewed, id='ticketmaster:k7vGF_4M3EccR',
                            firstSeen='2026-10-30T16:29:56Z',
                            image='assets/artists/alex-jean.webp')
        old_path = event_path(ticketmaster)
        feeds = {'events.json': [ticketmaster],
                 'supplemental-events.json': [copy.deepcopy(reviewed)]}
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds))
        self.assertEqual(reviewed['id'], ticketmaster['id'])
        self.assertEqual(reviewed['firstSeen'], ticketmaster['firstSeen'])
        self.assertEqual(reviewed['advertisedBilling'], ticketmaster['advertisedBilling'])
        self.assertEqual(artwork.BY_ID[reviewed['id'].removeprefix('manual:')]['image'],
                         ticketmaster['image'])
        self.assertIn(old_path, ticketmaster['legacyEventPaths'])
        self.assertEqual(1, len({event['id'] for feed in feeds.values() for event in feed}))

    def test_returning_808_calendar_keeps_reviewed_url_flyer_and_original_discovery(self):
        canonical = dict(id='manual:808-beezy-bandsintown-108856031',
                         title='808 BEEZY — Live at FCA Warrior Night', startDate='2026-11-02',
                         startTime='20:00', venue='FCA Warrior Night', city='Fort Wayne',
                         state='IN', artists=['808 BEEZY'], firstSeen='2026-09-12')
        incoming = dict(canonical, id='bandsintown:108856031', title='FCA Warrior Night',
                        firstSeen='2026-10-17', image='artist-photo.webp')
        history = [{'event': copy.deepcopy(canonical), 'firstSeenOnCalendar': '2026-09-11'},
                   {'event': dict(incoming, firstSeen='2026-09-02')},
                   {'event': dict(incoming, startDate='2025-11-02', firstSeen='2025-09-02')}]
        before = copy.deepcopy(history)
        self.assertEqual(1, artwork.reconcile_provider_duplicates({'primary': [incoming]}, history))
        self.assertEqual(canonical['id'], incoming['id'])
        self.assertEqual(canonical['title'], incoming['title'])
        self.assertEqual('2026-09-02', incoming['firstSeen'])
        self.assertEqual(artwork.BY_ID[canonical['id'].removeprefix('manual:')]['image'], incoming['image'])
        self.assertEqual(before, history)

    def test_known_manual_prefix_reimports_keep_already_published_unprefixed_ids(self):
        from build_seo_site import event_path
        for alias, identity in artwork.PROVIDER_ALIASES.items():
            if not alias.startswith('manual:'):
                continue
            canonical = dict(id=identity, title='Reviewed show', startDate=artwork.BY_ID[identity]['startDate'],
                             venue='Reviewed venue', city='Reviewed city', state='TX', artists=['Artist'],
                             timezone='America/Chicago', endTime='23:00', firstSeen='2026-09-01')
            incoming = dict(canonical, id=alias, timezone='', endTime='', firstSeen='2026-10-17')
            wanted_path = event_path(canonical)
            feeds = {'primary': [incoming], 'manual': [canonical]}
            artwork.reconcile_provider_duplicates(feeds)
            self.assertEqual(wanted_path, event_path(incoming))
            self.assertEqual('America/Chicago', incoming['timezone'])
            self.assertEqual('23:00', incoming['endTime'])
            self.assertEqual('2026-09-01', incoming['firstSeen'])

    def test_manual_reimport_keeps_full_billing_without_expanding_curated_profiles(self):
        identity = 'above-the-noise-rooftop-washington-2026-10-31'
        canonical = dict(id=identity, title='Above the Noise', startDate='2026-10-31',
                         venue='Rooftop', city='Washington', state='DC', artists=['Howard Langford'],
                         advertisedBilling=['Nate Period', 'Howard Langford', 'Kevin "KC" Campbell'])
        incoming = dict(canonical, id='manual:' + identity, artists=list(canonical['advertisedBilling']))
        artwork.reconcile_provider_duplicates({'primary': [incoming], 'manual': [canonical]})
        self.assertEqual(['Howard Langford'], incoming['artists'])
        self.assertEqual(3, len(incoming['advertisedBilling']))

    def test_current_manual_artist_associations_win_over_stale_supplemental_copy(self):
        identity = 'above-the-noise-rooftop-washington-2026-10-31'
        seed = dict(id=identity, title='Above the Noise', startDate='2026-10-31',
                    venue='Rooftop', city='Washington', state='DC',
                    artists=['Nate Period', 'Howard Langford', 'Kevin "KC" Campbell'],
                    advertisedBilling=['Nate Period', 'Howard Langford', 'Kevin "KC" Campbell', 'Bre Black'])
        stale = dict(seed, artists=['Howard Langford'])
        incoming = dict(seed, id='manual:' + identity)
        feeds = {'events.json': [incoming], 'supplemental-events.json': [stale],
                 'config/manual-events.json': [seed]}
        artwork.reconcile_provider_duplicates(feeds)
        self.assertEqual(['Nate Period', 'Howard Langford', 'Kevin "KC" Campbell'], incoming['artists'])
        self.assertEqual(incoming['artists'], stale['artists'])
        self.assertNotIn('Bre Black', incoming['artists'])
        self.assertIn('Bre Black', incoming['advertisedBilling'])

    def test_ignition_new_york_placeholder_retains_reviewed_show_across_rollover(self):
        from build_seo_site import event_path
        label = dict(id='official:b240438b7b7f8a82189d', title='1K Phew — Live at TBD',
                     startDate='2027-02-20', startTime='', venue='TBD', city='New York',
                     state='NY', country='US', artists=['1K Phew'], firstSeen='2026-10-17')
        original = '/event/1k-phew-at-tbd-2027-02-20-new-york-d4abcd/'
        reviewed = dict(label, id='bandsintown:1040597655', title='1K Phew at Ignition New York',
                        venue='Calvary Baptist Church NYC', address='123 W 57th St', startTime='09:45',
                        firstSeen='2026-10-15T15:24:10Z', canonicalPath=original,
                        officialUrl='https://www.ignitionstudents.org/new-york')
        history = [{'event': copy.deepcopy(reviewed)}]
        for day in ('2026-12-20', '2026-12-21', '2027-02-20', '2027-02-21'):
            with self.subTest(day=day), patch.dict('os.environ', KC_CATALOG_DAY=day):
                feeds = {'primary': [dict(label)]}
                self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds, history))
                survivor, = feeds['primary']
                self.assertEqual({k: survivor[k] for k in reviewed}, reviewed)
                self.assertIn(event_path(label), survivor['legacyEventPaths'])
                self.assertEqual(survivor['canonicalPath'], original)
                empty = {'primary': []}
                self.assertEqual(0, artwork.reconcile_provider_duplicates(empty, history))
                self.assertEqual(empty['primary'], [])
        self.assertEqual(history, [{'event': reviewed}])
        for change in (dict(venue='Another venue'), dict(state='NJ'), dict(city='Albany'),
                       dict(country='CA'), dict(startDate='2027-02-21'), dict(startTime='13:00'),
                       dict(artists=['Someone Else'])):
            with self.subTest(change=change), self.assertRaisesRegex(ValueError, 'identity conflict'):
                artwork.reconcile_provider_duplicates({'primary': [dict(label, **change)]}, history)
        feeds = {'primary': [dict(label, status='postponed'), dict(reviewed)]}
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds))
        self.assertEqual([r['status'] for r in feeds['primary']], ['postponed'])

    def test_ignition_atlanta_label_placeholder_matches_only_the_reviewed_school(self):
        from apply_verified_show_information import enrich
        root = Path(__file__).resolve().parents[1]
        registry = json.loads((root / 'config/verified-show-information.json').read_text())['events']
        raw = dict(id='bandsintown:1040595947', title='1K Phew at TBD', startDate='2027-02-13',
                   startTime='09:30', venue='TBD', address='TBD', city='Atlanta', state='GA',
                   country='US', artists=['1K Phew'], firstSeen='2026-10-20')
        canonical = enrich(raw, registry)
        self.assertEqual(('Peachtree Ridge High School', 'Suwanee', '', '30024'),
                         (canonical['venue'], canonical['city'], canonical['startTime'], canonical['postalCode']))
        alias = dict(raw, id='official:540ae4cdd11793a36815', startTime='')
        feeds = {'primary': [copy.deepcopy(canonical), copy.deepcopy(alias)]}
        history = [{'event': raw, 'firstSeenOnCalendar': '2026-10-15'}]
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds, history))
        survivor, = feeds['primary']
        self.assertEqual('2026-10-15', survivor['firstSeen'])
        self.assertEqual('Suwanee', survivor['city'])
        self.assertEqual('', survivor['startTime'])
        self.assertEqual(enrich(survivor, registry), survivor)
        for different in ({'city': 'Macon'}, {'venue': 'Different High School'}, {'state': 'FL'}):
            with self.subTest(different=different), self.assertRaisesRegex(ValueError, 'identity conflict'):
                artwork.reconcile_provider_duplicates({'primary': [copy.deepcopy(canonical), dict(alias, **different)]})

    def test_observed_label_calendar_duplicates_keep_published_provider_pages(self):
        for identity, verified in artwork.PUBLISHED_DATES.items():
            alias, canonical_id = next((k, v) for k, v in artwork.PROVIDER_ALIASES.items()
                                       if v.removeprefix('manual:') == identity)
            canonical = dict(id=canonical_id, title='Published concert', **verified, startTime='19:00',
                             venue='Reviewed venue', city='Reviewed city', state='TX', artists=['Artist'])
            incoming = dict(canonical, id=alias, title='Label concert', startTime='')
            feeds = {'primary': [incoming], 'supplemental': [canonical]}
            artwork.reconcile_provider_duplicates(feeds)
            self.assertEqual(canonical_id, incoming['id'])
            self.assertEqual('Published concert', incoming['title'])
            self.assertEqual('19:00', incoming['startTime'])

    def test_reviewed_glovember_keeps_music_time_and_complete_bill(self):
        from apply_sep26_requested_lineups import PATCHES
        canonical = dict(copy.deepcopy(PATCHES['bandsintown:1040378722']),
                         id='bandsintown:1040378722', city='Los Angeles', state='CA')
        incoming = dict(canonical, id='ticketmaster:vv1AaZkfMGkd2fZDG',
                        startTime='19:00', artists=['Miles Minnick'])
        feeds = {'primary': [incoming], 'supplemental': [canonical]}
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds))
        self.assertEqual('20:00', incoming['startTime'])
        self.assertIn('CJ Emulous', incoming['artists'])
        self.assertIn('Eli Williams', incoming['advertisedBilling'])
        self.assertEqual(canonical, incoming)

    def glovember_ticketmaster_records(self):
        from apply_sep26_requested_lineups import PATCHES
        from update_events import extract_ticketmaster_event
        canonical = dict(copy.deepcopy(PATCHES['bandsintown:1040378722']),
                         id='bandsintown:1040378722', city='Los Angeles', state='CA',
                         firstSeen='2026-08-09T00:00:00Z')
        # Nov 10 public ticket listing names Miles, Tommy and DJ Mal-Ski;
        # only the first two are tracked profiles. Its More Info still says
        # 7 PM doors and 8 PM show for this exact reviewed ticket identity.
        raw = dict(id='vv1AaZkfMGkd2fZDG', name='Miles Minnick - GLOVEMBER',
                   url=canonical['ticketUrl'],
                   dates={'start': {'localDate': '2026-11-14', 'localTime': '19:00:00'},
                          'timezone': 'America/Los_Angeles', 'status': {'code': 'onsale'}},
                   classifications=[{'segment': {'name': 'Music'}}],
                   _embedded={'venues': [{'name': 'The Belasco',
                                          'city': {'name': 'Los Angeles'},
                                          'state': {'stateCode': 'CA'},
                                          'country': {'countryCode': 'US'}}],
                              'attractions': [{'name': name} for name in
                                              ('Miles Minnick', 'Tommy Zuko', 'DJ Mal-Ski')]})
        incoming = extract_ticketmaster_event(
            raw, 'Miles Minnick', {'miles minnick': 'Miles Minnick', 'tommy zuko': 'Tommy Zuko'},
            '2026-11-10T12:00:00Z')
        self.assertEqual(['Miles Minnick', 'Tommy Zuko'], incoming['artists'])
        self.assertEqual('19:00', incoming['startTime'])
        return canonical, incoming

    def test_glovember_fresh_partial_ticket_bill_preserves_reviewed_release(self):
        from build_seo_site import event_path
        canonical, incoming = self.glovember_ticketmaster_records()
        expected_path = event_path(canonical)
        alias_path = event_path(incoming)
        expected = copy.deepcopy(canonical)
        feeds = {'events.json': [incoming], 'supplemental-events.json': [canonical]}
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds))
        for field in ('id', 'title', 'startDate', 'startTime', 'startDateTime', 'doorsTime',
                      'artists', 'advertisedBilling', 'officialBill', 'ticketUrl', 'firstSeen'):
            self.assertEqual(expected[field], incoming[field], field)
        self.assertEqual(expected_path, event_path(incoming))
        self.assertIn(alias_path, incoming['legacyEventPaths'])
        self.assertIn('ticketmaster:vv1AaZkfMGkd2fZDG', incoming['mergedFromIds'])
        self.assertEqual(artwork.BY_ID[canonical['id']]['image'], incoming['image'])
        once = copy.deepcopy(feeds)
        self.assertEqual(0, artwork.reconcile_provider_duplicates(feeds))
        self.assertEqual(once, feeds)

    def test_glovember_partial_bill_still_rejects_performance_conflicts(self):
        canonical, incoming = self.glovember_ticketmaster_records()
        changes = ({'artists': ['Miles Minnick', 'Unreviewed artist']},
                   {'artists': ['Tommy Zuko']}, {'artists': []},
                   {'startDate': '2026-11-15'}, {'startTime': '18:00'},
                   {'startTime': '21:00'}, {'venue': 'Another venue'},
                   {'city': 'San Diego'}, {'state': 'NV'})
        for change in changes:
            with self.subTest(change=change):
                feeds = {'primary': [dict(incoming, **change)],
                         'reviewed': [copy.deepcopy(canonical)]}
                before = copy.deepcopy(feeds)
                with self.assertRaisesRegex(ValueError, 'identity conflict'):
                    artwork.reconcile_provider_duplicates(feeds)
                self.assertEqual(before, feeds)
        feeds = {'primary': [incoming], 'reviewed': [dict(canonical, doorsTime='18:00')]}
        with self.assertRaisesRegex(ValueError, 'identity conflict'):
            artwork.reconcile_provider_duplicates(feeds)

    def test_glovember_partial_bill_cancellation_is_preserved(self):
        canonical, incoming = self.glovember_ticketmaster_records()
        for status in ('cancelled', 'postponed'):
            with self.subTest(status=status):
                fresh = dict(incoming, status=status)
                artwork.reconcile_provider_duplicates(
                    {'primary': [fresh], 'reviewed': [copy.deepcopy(canonical)]})
                self.assertEqual(status, fresh['status'])
                self.assertEqual(canonical['artists'], fresh['artists'])

    def test_reviewed_festival_collapses_exact_primary_duplicate_not_other_shows(self):
        from apply_sep26_requested_lineups import PATCHES
        canonical = dict(copy.deepcopy(PATCHES['rock-the-universe-orlando-2027']),
                         id='manual:rock-the-universe-orlando-2027')
        incoming = dict(canonical, id='official:498b9c1935ee983f352d')
        other = dict(canonical, id='separate-unreviewed-performance')
        feeds = {'primary': [incoming, canonical, other]}
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds))
        self.assertEqual([canonical['id'], other['id']], [row['id'] for row in feeds['primary']])
        self.assertEqual('2027-01-23', feeds['primary'][0]['endDate'])

    def test_exact_provider_duplicate_preserves_reviewed_identity_details_and_age(self):
        from build_seo_site import event_path, merge_events
        canonical = dict(id='bandsintown:108881783', title='Hulvey at Vines Center',
                         startDate='2026-11-06', startTime='20:00', venue='Vines Center',
                         city='Lynchburg', state='VA', artists=['Hulvey'], status='scheduled',
                         sources=[{'name': 'Reviewed venue'}])
        incoming = dict(canonical, id='official:82953bf17964628bbd9b',
                        title='Hulvey — Live at Vines Center', startTime='',
                        firstSeen='2026-10-17', sources=[{'name': 'Reach Records'}],
                        status='cancelled', image='artist-photo.jpg')
        old_path, canonical_path = event_path(incoming), event_path(canonical)
        feeds = {'events.json': [incoming], 'supplemental-events.json': [canonical]}
        history = [{'event': copy.deepcopy(canonical), 'firstSeenOnCalendar': '2026-09-01'}]
        self.assertEqual(1, artwork.reconcile_provider_duplicates(feeds, history))
        self.assertEqual(canonical, incoming)
        self.assertEqual(canonical_path, event_path(incoming))
        self.assertIn(old_path, incoming['legacyEventPaths'])
        self.assertEqual('20:00', incoming['startTime'])
        self.assertEqual('2026-09-01', incoming['firstSeen'])
        self.assertEqual('cancelled', incoming['status'])
        self.assertEqual(2, len(incoming['sources'][1:]))
        self.assertEqual(artwork.BY_ID[canonical['id']]['image'], incoming['image'])
        self.assertEqual(1, len(merge_events(*feeds.values())))
        once = copy.deepcopy(feeds)
        self.assertEqual(0, artwork.reconcile_provider_duplicates(feeds, history))
        self.assertEqual(once, feeds)

    def test_provider_duplicate_conflicts_fail_instead_of_guessing_or_restoring_history(self):
        canonical = dict(id='bandsintown:108975912', startDate='2026-11-29', startTime='19:00',
                         venue='Variety Playhouse', city='Atlanta', state='GA', artists=['Alex Jean'])
        alias = dict(canonical, id='ticketmaster:Z7r9jZ1AAepra')
        for field, value in [('startDate', '2026-12-01'), ('startTime', '21:00'),
                             ('venue', 'Different venue'), ('artists', ['Another artist'])]:
            feeds = {'primary': [dict(alias, **{field: value})], 'supplemental': [copy.deepcopy(canonical)]}
            before = copy.deepcopy(feeds)
            with self.assertRaisesRegex(ValueError, 'identity conflict'):
                artwork.reconcile_provider_duplicates(feeds)
            self.assertEqual(before, feeds)
        with self.assertRaisesRegex(ValueError, 'missing reviewed record'):
            artwork.reconcile_provider_duplicates({'primary': [alias]})
        unknown = {'primary': [dict(alias, id='unreviewed-provider-id')], 'supplemental': [canonical]}
        before = copy.deepcopy(unknown)
        self.assertEqual(0, artwork.reconcile_provider_duplicates(unknown))
        self.assertEqual(before, unknown)

    def test_retained_identity_only_reconciles_a_current_exact_duplicate(self):
        canonical = dict(id='bandsintown:108975912', title='Reviewed Atlanta concert',
                         startDate='2026-11-29', startTime='19:00', venue='Variety Playhouse',
                         city='Atlanta', state='GA', artists=['Alex Jean'], firstSeen='2026-09-01')
        history = [{'event': copy.deepcopy(canonical)}]
        before = copy.deepcopy(history)
        empty = {'primary': []}
        self.assertEqual(0, artwork.reconcile_provider_duplicates(empty, history))
        self.assertEqual([], empty['primary'])
        incoming = dict(canonical, id='ticketmaster:Z7r9jZ1AAepra', firstSeen='2026-10-17', status='cancelled')
        self.assertEqual(1, artwork.reconcile_provider_duplicates({'primary': [incoming]}, history))
        self.assertEqual(canonical['id'], incoming['id'])
        self.assertEqual('cancelled', incoming['status'])
        self.assertEqual('2026-09-01', incoming['firstSeen'])
        self.assertEqual(before, history)
        moved = dict(canonical, id='ticketmaster:Z7r9jZ1AAepra', startDate='2026-12-01')
        with self.assertRaisesRegex(ValueError, 'identity conflict'):
            artwork.reconcile_provider_duplicates({'primary': [moved]}, history)

    def test_refresh_restores_artwork_without_changing_event_identity_or_details(self):
        for pin in artwork.PINS:
            with self.subTest(event=pin["id"]):
                event = {"id": "manual:" + pin["id"], "startDate": pin["startDate"],
                         "startTime": "19:30", "venue": "Approved venue", "city": "Approved city",
                         "firstSeen": "2026-08-01", "artists": ["Existing curated artist"],
                         "image": "https://example.com/stale-artist.jpg", "imageType": "artist"}
                before = copy.deepcopy(event)
                self.assertTrue(artwork.patch_event(event))
                for key in ("id", "startDate", "startTime", "venue", "city", "firstSeen", "artists"):
                    self.assertEqual(event[key], before[key])
                self.assertEqual(event["image"], pin["image"])
                self.assertTrue((artwork.ROOT / pin["image"]).is_file())
                once = copy.deepcopy(event)
                artwork.patch_event(event)
                self.assertEqual(event, once)

    def test_date_change_and_unrelated_show_do_not_borrow_a_poster(self):
        for event in ({"id": artwork.PINS[0]["id"], "startDate": "2027-09-26"},
                      {"id": "unrelated-event", "startDate": "2026-10-03"}):
            before = copy.deepcopy(event)
            self.assertFalse(artwork.patch_event(event))
            self.assertEqual(event, before)

    def test_ticket_sources_survive_refresh_without_losing_calendar_evidence(self):
        for event_id, provider in (("bandsintown:108945796", "eventbrite.com"),
                                   ("bandsintown:108144023", "ticketmaster.com"),
                                   ("bandsintown:108144061", "ticketmaster.com"),
                                   ("bandsintown:108881783", "liberty.edu")):
            pin = artwork.BY_ID[event_id]
            old_source = {"name": "Bandsintown", "url": "https://www.bandsintown.com/e/original"}
            event = {"id": event_id, "startDate": pin["startDate"], "sources": [old_source],
                     "officialUrl": old_source["url"], "ticketUrl": old_source["url"],
                     "firstSeen": "2026-08-01"}
            artwork.patch_event(event)
            artwork.patch_event(event)
            self.assertIn(provider, event["officialUrl"])
            if event_id == "bandsintown:108881783":
                # Liberty's calendar remains the evidence source while the
                # admission button points directly to its official box office.
                self.assertEqual(event["ticketUrl"], "https://liberty.evenue.net/event/SA26/SA-02")
            else:
                self.assertEqual(event["ticketUrl"], event["officialUrl"])
            self.assertEqual(event["sources"], [event["sources"][0], old_source])
            self.assertEqual(event["sources"][0]["url"], pin["officialUrl"])
            self.assertEqual(event["firstSeen"], "2026-08-01")

    def test_saved_by_grace_lists_all_five_without_creating_artist_profiles(self):
        pin = artwork.BY_ID["supplemental:issac-mansfield-saved-by-grace-2026"]
        self.assertEqual(pin["advertisedBilling"],
                         ["Issac Mansfield", "Josh Morgan", "DJ CAM", "Lev Nova", "Junado"])
        self.assertEqual(pin["officialBill"], pin["advertisedBilling"])
        self.assertNotIn("artists", pin)

    def test_same_title_tour_stops_keep_their_own_artwork(self):
        from finalize_sep12_complete_closeout import apply_artwork_replacements, event_path
        from pin_verified_event_artwork import patch_event_detail
        rows = [dict(id="manual:shared-tour-elizabeth-2026", title="Shared Tour",
                     startDate="2026-10-02", city="Elizabeth", image="/october-2.jpg"),
                dict(id="manual:shared-tour-rockville-centre-2026", title="Shared Tour",
                     startDate="2026-10-03", city="Rockville Centre", image="/old-photo.jpg")]
        replacement = {"image": "/october-3.jpg", "imageType": "event_artwork",
                       "source": "Organizer", "sourceUrl": "https://example.com", "classification": 1}
        with tempfile.TemporaryDirectory() as tmp, patch.dict(
            "finalize_sep12_complete_closeout.ARTWORK_REPLACEMENTS",
            {("Shared Tour", "2026-10-03"): replacement}
        ):
            root = Path(tmp)
            (root / "events.json").write_text(json.dumps(rows))
            (root / "supplemental-events.json").write_text("[]")
            for row in rows:
                page = root / event_path(row) / "index.html"
                page.parent.mkdir(parents=True)
                detail = f'<h1>{row["title"]}</h1><div class="event-detail-media"><img src="{row["image"]}"></div>'
                page.write_text(patch_event_detail(detail, row["startDate"])[0])
            apply_artwork_replacements(root, rows)
            earlier = (root / event_path(rows[0]) / "index.html").read_text()
            later = (root / event_path(rows[1]) / "index.html").read_text()
            self.assertIn("/october-2.jpg", earlier)
            self.assertIn("/october-3.jpg", later)


if __name__ == "__main__":
    unittest.main()
