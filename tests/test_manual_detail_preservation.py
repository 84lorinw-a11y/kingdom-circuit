"""Reviewed facts must survive collection, deduplication and publication."""
from copy import deepcopy
from datetime import date
import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import update_events as collector


class ManualDetailsTests(unittest.TestCase):
    def raw(self):
        return {
            'id': 'reviewed-show', 'title': 'Salt and Light Nights',
            'startDate': '2099-01-23', 'startTime': '18:00',
            'venue': 'Cafe Hey', 'address': '1540 N Franklin St',
            'city': 'Tampa', 'state': 'FL', 'country': 'US',
            'artists': ['Zenwi'], 'unconfirmedArtists': ['Zenwi'],
            'advertisedBilling': [], 'confirmedMusicalBilling': [],
            'lineupExplicit': False, 'lineupStatus': 'to_be_announced',
            'officialUrl': 'https://example.com/show', 'ticketUrl': '',
            'ticketUrlVerified': False, 'timezone': 'America/New_York',
            'startDateTime': '2099-01-23T18:00:00-05:00',
            'endTime': '19:30', 'doorsTime': '17:30', 'postalCode': '33602',
            'organizer': 'Azenwi 4 Africa', 'private': False,
            'ageRestriction': '16+; minors with a guardian',
            'scheduleDetails': [{'label': 'Doors', 'text': '5:30 PM'}],
            'publicDescription': 'Live music; artist lineup to be announced.',
            'lastVerified': '2098-12-22T15:30:00Z',
        }

    def assert_details(self, event, raw):
        for field in collector.MANUAL_DETAIL_FIELDS & raw.keys():
            self.assertEqual(event[field], raw[field], field)

    def test_round_trip_preserves_reviewed_facts_and_empty_values(self):
        raw = self.raw()
        event = collector.normalize_manual_event(raw, '2098-12-23T10:00:00Z')
        final = collector.finalize_events([event], {}, date(2098, 12, 23))[0]
        self.assert_details(final, raw)
        self.assertNotIn('_reviewedManualDetails', final)
        self.assertEqual(set(final['artists']) - set(final['unconfirmedArtists']), set())

    def test_provider_deduplication_keeps_review_in_both_orders(self):
        raw = self.raw()
        manual = collector.normalize_manual_event(raw, '2098-12-23T10:00:00Z')
        provider = deepcopy(manual)
        provider.pop('_reviewedManualDetails')
        for key in collector.MANUAL_DETAIL_FIELDS:
            provider.pop(key, None)
        provider.update(sourcePriority=94, ticketUrl='https://example.com/show',
                        lastVerified='2098-12-23T11:00:00Z')
        for first, second in ((provider, manual), (manual, provider)):
            with self.subTest(first=first['sourcePriority']):
                merged = collector.merge_two_events(first, second)
                final = collector.finalize_events([merged], {}, date(2098, 12, 23))[0]
                self.assert_details(final, raw)

    def test_collector_evidence_cannot_be_injected_by_manual_record(self):
        raw = self.raw()
        raw.update(sourcePriority=9999, externalIds={'wrong': 'identity'},
                   _reviewedManualDetails={'country': 'XX'})
        event = collector.normalize_manual_event(raw, '2098-12-23T10:00:00Z')
        self.assertEqual(event['sourcePriority'], collector.AUTHORITY_RANKS['manual_verified'])
        self.assertEqual(event['externalIds'], {'manual': 'reviewed-show'})
        self.assertNotIn('country', event['_reviewedManualDetails'])

    def test_private_and_reviewed_metadata_are_not_mutated(self):
        raw = self.raw()
        raw['private'] = True
        original = deepcopy(raw)
        event = collector.normalize_manual_event(raw, '2098-12-23T10:00:00Z')
        final = collector.finalize_events([event], {}, date(2098, 12, 23))[0]
        self.assertTrue(final['private'])
        final['scheduleDetails'][0]['text'] = 'changed'
        self.assertEqual(raw, original)


if __name__ == '__main__':
    unittest.main()
