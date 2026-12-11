"""Apple's UTC instants must never be published as unlabelled venue time."""
import copy
from datetime import date
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import update_events as collector
import catalog_removals as catalog
import url_continuity as continuity

FIXTURE = json.loads((ROOT / 'tests/fixtures/apple-mike-teezy-calendar.json').read_text())
URL = FIXTURE['sourceUrl']
KEEP_ID = 'manual:christmas-with-tasha-page-lockhart-and-friends-high-point-2026-12-19'
ALIAS_ID = 'official:637caddc1c1f620df47a'
KEEP_PATH = '/event/christmas-with-tasha-page-lockhart-and-friends-2026-12-19-high-point-366843/'
ALIAS_PATH = '/event/mike-teezy-the-golden-doors-event-venue-and-lounge-2026-12-19-high-point-eabbc7/'


def collect(events=None, cards=None, source=None):
    events = copy.deepcopy(FIXTURE['jsonldEvents'] if events is None else events)
    cards = copy.deepcopy(FIXTURE['calendarCards'] if cards is None else cards)
    source = source if source is not None else {'name': 'Mike Teezy Apple Music concerts',
              'artist': 'Mike Teezy', 'parser': 'jsonld', 'authority': 'artist_calendar'}
    markup = ('<script type="application/ld+json">' + json.dumps(events) + '</script>'
              '<script type="application/json" id="serialized-server-data">' +
              json.dumps([{'data': {'sections': [{'items': cards}]}}]) + '</script>')
    return collector.collect_jsonld_source_from_html(
        source, URL, markup, {'mike teezy': 'Mike Teezy'}, '2026-12-11T13:34:47Z')


class AppleVenueTimeTests(unittest.TestCase):
    def test_primary_evidence_converts_golden_doors_and_garner(self):
        events = {event['city']: event for event in collect()}
        for city, expected in {
            'High Point': ('2026-12-19', '18:00', '2026-12-19', '20:00'),
            'Garner': ('2027-02-27', '15:00', '2027-02-27', '19:00'),
        }.items():
            event = events[city]
            self.assertEqual(expected, tuple(event[key] for key in
                             ('startDate', 'startTime', 'endDate', 'endTime')))
            self.assertEqual('America/New_York', event['timezone'])
            self.assertTrue(event['startDateTime'].endswith('-05:00'))
        self.assertEqual(ALIAS_ID, events['High Point']['id'])
        self.assertEqual('official:718febbb9aead6d818e3', events['Garner']['id'])

    def test_offsets_are_instants_and_old_provider_identity_survives(self):
        event = copy.deepcopy(FIXTURE['jsonldEvents'][1])
        event.update(startDate='2026-12-20T01:00:00+02:00', endDate='2026-12-20T03:00:00+02:00')
        result = collect([event])[0]
        self.assertEqual(ALIAS_ID, result['id'])
        self.assertEqual(('2026-12-19', '18:00', '2026-12-19', '20:00'),
                         tuple(result[key] for key in ('startDate', 'startTime', 'endDate', 'endTime')))

    def test_local_day_rollover_preserves_raw_provider_id(self):
        event = copy.deepcopy(FIXTURE['jsonldEvents'][1])
        card = copy.deepcopy(FIXTURE['calendarCards'][1])
        event.update(startDate='2026-12-20T01:00:00Z', endDate='2026-12-20T03:00:00Z')
        card['artwork']['date'] = event['startDate']
        result = collect([event], [card])[0]
        old_id = 'official:' + collector.event_hash([
            URL, event['name'], '2026-12-20', event['location']['name'], 'High Point', 'NC'])
        self.assertEqual(old_id, result['id'])
        self.assertEqual('2026-12-19', result['startDate'])
        self.assertEqual('20:00', result['startTime'])

    def test_dst_uses_event_date_and_preserves_repeated_hour_offset(self):
        for instant, expected, suffix in (
            ('2027-07-02T00:00:00Z', ('2027-07-01', '20:00'), '-04:00'),
            ('2026-11-01T05:30:00Z', ('2026-11-01', '01:30'), '-04:00'),
            ('2026-11-01T06:30:00Z', ('2026-11-01', '01:30'), '-05:00'),
        ):
            with self.subTest(instant=instant):
                event = copy.deepcopy(FIXTURE['jsonldEvents'][1])
                card = copy.deepcopy(FIXTURE['calendarCards'][1])
                event.update(startDate=instant, endDate=instant)
                card['artwork']['date'] = instant
                result = collect([event], [card])[0]
                self.assertEqual(expected, (result['startDate'], result['startTime']))
                self.assertTrue(result['startDateTime'].endswith(suffix))

    def test_unmatched_missing_invalid_and_ambiguous_zones_hold_only_unsafe_row(self):
        for kind in ('missing', 'wrong_venue', 'wrong_city', 'wrong_instant', 'invalid', 'ambiguous'):
            with self.subTest(kind=kind):
                cards = copy.deepcopy(FIXTURE['calendarCards'])
                if kind == 'missing':
                    cards.pop(1)
                elif kind == 'wrong_venue':
                    cards[1]['subtitle'] = 'Different venue · Sat, Dec 19 · 6 PM'
                elif kind == 'wrong_city':
                    cards[1]['title'] = 'Other city'
                elif kind == 'wrong_instant':
                    cards[1]['artwork']['date'] = '2026-12-19T22:00:00Z'
                elif kind == 'invalid':
                    cards[1]['artwork']['timeZone'] = 'Unknown/Zone'
                else:
                    other = copy.deepcopy(cards[1]); other['artwork']['timeZone'] = 'America/Chicago'
                    cards.append(other)
                source = {'artist': 'Mike Teezy'}
                events = collect(cards=cards, source=source)
                self.assertEqual({'Garner', 'Winston-salem'}, {event['city'] for event in events})
                self.assertEqual('venue_timezone_unconfirmed', source['_collectionWarnings'][0]['reason'])
                self.assertEqual('2026-12-19T23:00:00Z', source['_collectionWarnings'][0]['providerStartDate'])

    def test_source_state_does_not_supply_a_timezone_and_detail_explicit_zone_can(self):
        event = copy.deepcopy(FIXTURE['jsonldEvents'][1])
        self.assertEqual([], collect([event], [], {'artist': 'Mike Teezy', 'state': 'NC'}))
        event['location']['timeZone'] = 'America/New_York'
        self.assertEqual('18:00', collect([event], [])[0]['startTime'])

    def test_card_zone_overrides_calendar_wide_zone_but_conflicting_event_zone_holds(self):
        event = copy.deepcopy(FIXTURE['jsonldEvents'][1])
        result = collect([event], source={'artist': 'Mike Teezy', 'timezone': 'America/Chicago'})[0]
        self.assertEqual('18:00', result['startTime'])
        event['location']['timeZone'] = 'America/Los_Angeles'
        self.assertEqual([], collect([event]))

    def test_source_configured_timezone_and_naive_local_dates_remain_supported(self):
        event = copy.deepcopy(FIXTURE['jsonldEvents'][1])
        result = collect([event], [], {'artist': 'Mike Teezy', 'timezone': 'America/New_York'})[0]
        self.assertEqual('18:00', result['startTime'])
        event.update(startDate='2026-12-19T18:00:00', endDate='2026-12-19T21:00:00')
        result = collect([event], [])[0]
        self.assertEqual(('2026-12-19', '18:00', ''),
                         (result['startDate'], result['startTime'], result['timezone']))

    def test_reviewed_dance_class_stays_held_after_time_normalization(self):
        event = next(event for event in collect() if event['city'] == 'Winston-salem')
        self.assertEqual('official:22266e20021b7ab47403', event['id'])
        self.assertEqual('16:00', event['startTime'])
        self.assertTrue(catalog.withheld_event(event))


class AppleTimezoneOmissionRetentionTests(unittest.TestCase):
    def setUp(self):
        self.previous = next(event for event in collect() if event['id'] == ALIAS_ID)
        self.previous.update(image='assets/reviewed.jpg', firstSeen='2026-11-20T00:00:00Z',
                             lastVerified='2026-12-10T00:00:00Z')
        self.reviews = [{'eventId': ALIAS_ID, 'sourceUrl': URL,
                         'reason': 'venue_timezone_unconfirmed', 'providerStatus': 'scheduled'}]

    def preserve(self, current, previous=None, reviews=None, today=date(2026, 12, 11)):
        return collector.preserve_timezone_review_existing(
            current, [self.previous] if previous is None else previous,
            self.reviews if reviews is None else reviews, today)

    def test_exact_previously_accepted_row_retains_facts_without_new_verification(self):
        before = copy.deepcopy(self.previous)
        self.assertEqual([before], self.preserve([]))
        self.assertEqual(before, self.previous)
        self.assertTrue(self.reviews[0]['retainedPreviouslyAccepted'])
        self.assertEqual([], self.preserve([], previous=[]))

    def test_fresh_exact_or_reviewed_canonical_row_wins(self):
        fresh = dict(self.previous, startTime='19:00', lastVerified='2026-12-11T00:00:00Z')
        self.assertEqual([fresh], self.preserve([fresh]))
        manual = dict(fresh, id=KEEP_ID, endTime='21:00')
        self.assertEqual([manual], self.preserve([manual]))

    def test_expiry_removal_cancellation_and_source_change_do_not_restore_a_row(self):
        self.assertEqual([], self.preserve([], today=date(2026, 12, 21)))
        for status in ('cancelled', 'postponed', 'rescheduled', 'merged', 'hold', 'held'):
            self.assertEqual([], self.preserve([], previous=[dict(self.previous, status=status)]))
        self.assertEqual([], self.preserve([], previous=[dict(self.previous, holdReason='needs_review')]))
        for status in ('cancelled', 'postponed', 'rescheduled'):
            cancelled = [dict(self.reviews[0], providerStatus=status)]
            self.assertEqual([], self.preserve([], reviews=cancelled))
        wrong_source = [dict(self.reviews[0], sourceUrl='https://other.example/artist')]
        self.assertEqual([], self.preserve([], reviews=wrong_source))
        held = next(event for event in collect() if event['city'] == 'Winston-salem')
        reviews = [dict(self.reviews[0], eventId=held['id'])]
        self.assertEqual([], self.preserve([], previous=[held], reviews=reviews))

    def test_unconfirmed_new_row_receipt_uses_stable_identity_and_preserves_only_existing(self):
        source = {'artist': 'Mike Teezy'}
        raw = FIXTURE['jsonldEvents'][1]
        self.assertEqual([], collect([raw], [], source))
        reviews = source['_collectionWarnings']
        self.assertEqual(ALIAS_ID, reviews[0]['eventId'])
        self.assertEqual([self.previous], self.preserve([], reviews=reviews))
        self.assertTrue(reviews[0]['retainedPreviouslyAccepted'])


class HighPointIdentityTests(unittest.TestCase):
    def test_reimport_redirects_and_preserves_reviewed_manual_facts_and_archive(self):
        accepted = {
            'id': KEEP_ID, 'title': 'Christmas with Tasha Page Lockhart & Friends',
            'startDate': '2026-12-19', 'startTime': '18:00', 'endTime': '21:00',
            'timezone': 'America/New_York', 'venue': 'The Golden Doors Event Center',
            'address': '2025 Brentwood Street', 'city': 'High Point', 'state': 'NC', 'country': 'US',
            'artists': ['Mike Teezy'], 'headliner': 'Mike Teezy', 'status': 'scheduled',
            'image': 'assets/events/reviewed-christmas-flyer.jpg',
            'officialUrl': 'https://www.eventbrite.com/e/christmas-with-tasha-page-lockhart-friends-tickets-2004909976711',
            'sourceName': 'O3 Entertainment and Mike Teezy',
            'organizerName': 'O3 Entertainment and Golden Doors',
            'officialBill': ['Tasha Page-Lockhart', 'Lisa Page Brooks', 'Charles Clark', 'Mike Teezy'],
        }
        fresh = next(event for event in collect() if event['id'] == ALIAS_ID)
        self.assertEqual('20:00', fresh['endTime'])
        stale = dict(fresh, startTime='23:00', endDate='2026-12-20', timezone='')
        rules = json.loads((ROOT / continuity.RULES_FILE).read_text())
        rule = next(group for group in rules['merges'] if group['keepId'] == KEEP_ID)
        self.assertTrue(rule['identityOnly'])
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            continuity.save(root / continuity.RULES_FILE, {'merges': [rule]})
            state = continuity.empty_state()
            for event, path in ((accepted, KEEP_PATH), (stale, ALIAS_PATH)):
                state['events'][event['id']] = {'path': path, 'sourceIds': [], 'event': event}
            continuity.save(root / continuity.STATE_FILE, state)
            continuity.save(root / 'event-history.json', {'events': [{'event': accepted}, {'event': stale}]})
            history = (root / 'event-history.json').read_bytes()
            with patch.object(catalog, 'REVIEW_FILE', root / 'config/review-held-events.json'):
                for imported in (stale, fresh, fresh):
                    continuity.save(root / 'events.json', [imported])
                    continuity.save(root / 'supplemental-events.json', [accepted])
                    continuity.prepare(root)
                    for filename in continuity.FEEDS:
                        for result in continuity.load(root / filename, []):
                            for key, value in accepted.items():
                                self.assertEqual(value, result[key], key)
                            self.assertIn(ALIAS_ID, result['mergedFromIds'])
                    state = continuity.load(root / continuity.WORK_FILE, {})
                    self.assertEqual(KEEP_PATH, state['events'][KEEP_ID]['path'])
                    self.assertEqual(KEEP_PATH, state['redirects'][ALIAS_PATH])
                    self.assertNotIn(ALIAS_ID, state['events'])
                    self.assertEqual(history, (root / 'event-history.json').read_bytes())
                    continuity.persist(root, root / continuity.WORK_FILE)


if __name__ == '__main__':
    unittest.main()
