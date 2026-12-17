import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import private_events as private
from build_seo_site import scheduled, event_path, event_card, event_schema


class PrivateEventsTests(unittest.TestCase):
    def test_public_feed_redaction_is_narrow_and_preserves_source_history(self):
        hidden = {'id': 'private-1', 'title': 'Retreat', 'startDate': '2027-01-29',
                  'status': 'private', 'city': 'Town', 'state': 'OH', 'country': 'US',
                  'address': '123 Hidden Rd', 'address2': 'Second building', 'suite': 'Room 2',
                  'postalCode': '12345', 'fullAddress': '123 Hidden Rd, Town OH 12345'}
        public = dict(hidden, id='public-1', status='scheduled', title='Public concert')
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            site = root / 'public'
            site.mkdir()
            source = json.dumps([hidden, public])
            for name in ('events.json', 'supplemental-events.json'):
                (root / name).write_text(source)
                (site / name).write_text(source)
            (root / 'event-history.json').write_text(source)
            self.assertEqual(private.redact_public_feeds(site, root), 2)
            self.assertEqual(private.redact_public_feeds(site, root), 0)
            private.verify_public_feeds(site, root)
            for name in ('events.json', 'supplemental-events.json'):
                published = json.loads((site / name).read_text())
                self.assertEqual(published[1], public)
                self.assertEqual(published[0], {k: v for k, v in hidden.items() if k not in private.PRIVATE_ADDRESS_FIELDS})
                self.assertEqual((root / name).read_text(), source)
            self.assertEqual((root / 'event-history.json').read_text(), source)
            with self.assertRaisesRegex(ValueError, 'separate public artifact'):
                private.redact_public_feeds(root, root)
            (site / 'events.json').write_text(source)
            with self.assertRaisesRegex(AssertionError, 'Private address fields exposed'):
                private.verify_public_feeds(site, root)

    def test_provider_refresh_cannot_reopen_admission_or_remove_history(self):
        pinned = private.records()[0]
        stale = dict(pinned, status='scheduled', id='bandsintown:108856562')
        other = dict(stale, id='another-booking', startDate='2027-02-14')
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / 'config').mkdir()
            (root / 'config/private-events.json').write_text(json.dumps([pinned]))
            for filename in ('events.json', 'supplemental-events.json', 'config/manual-events.json'):
                (root / filename).write_text(json.dumps([stale, other]))
            (root / 'event-history.json').write_text(json.dumps({'events': [{'event': stale}, {'event': other}]}))
            (root / 'config/artist-website-seed-events.json').write_text(json.dumps([stale, other]))
            self.assertGreater(private.apply(root, as_of='2027-02-12'), 0)
            self.assertEqual(private.apply(root, as_of='2027-02-12'), 0)
            self.assertEqual(json.loads((root / 'events.json').read_text()), [pinned, other])
            history = json.loads((root / 'event-history.json').read_text())['events']
            self.assertEqual(len(history), 2)
            self.assertEqual(history[0]['event']['id'], stale['id'])
            self.assertEqual(history[0]['event']['status'], 'private')
            self.assertEqual(history[1]['event'], other)
            self.assertTrue(scheduled(history[0]['event']))
            self.assertNotIn('offers', event_schema(pinned))
            exported = root / 'public-history.json'
            self.assertEqual(private.public_history(exported, root), 1)
            self.assertEqual(json.loads(exported.read_text())['events'], [{'event': other}])
            self.assertEqual(len(json.loads((root / 'event-history.json').read_text())['events']), 2)

    def test_private_listing_labels_preserve_other_cards_and_urls(self):
        event = private.records()[0]
        other = dict(event, id='other-event', title='Public show', status='scheduled')
        source = event_card(event, []) + event_card(other, [])
        output = private.label_cards(source)
        self.assertIn('AMPLIFY (Private Event)', output)
        self.assertIn('Not open to the public.', output)
        self.assertIn(event_card(other, []), output)
        self.assertIn('href="' + event_path(event) + '"', output)
        self.assertEqual(private.label_cards(output), output)

    def test_private_dates_in_related_cards_keep_their_admission_label(self):
        from show_title_consistency import expected_titles, page_checks
        from mobile_discovery import Document

        events = private.records()
        paths = [event_path(event) for event in events]
        titles = expected_titles({path: dict(title=event['title'], private=True)
                                  for path, event in zip(paths, events)})
        def card(path, title):
            return (f'<article class="seo-related-card"><p>Fri, Feb 12</p>'
                    f'<h3><a href="{path}">{title}</a></h3><span>North Canton, OH</span></article>')
        public_card = card('/event/public-amplify/', 'AMPLIFY')
        page = '<div class="seo-related-grid">' + public_card + ''.join(
            card(path, event['title']) for path, event in zip(paths, events)) + '</div>'
        labeled = private.label_cards(page)
        self.assertIn(public_card, labeled)
        for path, event in zip(paths, events):
            self.assertIn(card(path, private.display_title(event)), labeled)
        self.assertEqual(private.label_cards(labeled), labeled)
        self.assertEqual(page_checks(Document(labeled), '/event/other/', titles, {}, False)['errors'], [])

    def test_private_title_matches_cards_detail_aliases_and_artist_rows(self):
        from mobile_discovery import Document
        from finalize_artist_details import enrich_row

        event = dict(private.records()[0], title='Retreat & Worship')
        original = dict(event)
        expected = 'Retreat & Worship (Private Event)'
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / 'config').mkdir()
            configuration = root / 'config/private-events.json'
            configuration.write_text(json.dumps([event]))
            before = configuration.read_bytes()
            site = root / 'public'
            site.mkdir()
            paths = private.write_pages(site, root)
            card = private.label_cards(event_card(event, []), root)
            card_doc = Document(card)
            self.assertEqual(expected, card_doc.text(card_doc.one(lambda n: n.tag == 'h3')))
            self.assertEqual(private.label_cards(card, root), card)
            self.assertEqual(event, original)
            self.assertEqual(configuration.read_bytes(), before)
            for path in paths:
                document = Document((site / path.strip('/') / 'index.html').read_text())
                self.assertEqual(expected, document.text(document.one(lambda n: n.tag == 'h1')))
                self.assertEqual(expected + ' | Kingdom Circuit',
                                 document.text(document.one(lambda n: n.tag == 'title')))
                self.assertEqual(expected + ' | Kingdom Circuit',
                                 document.one(lambda n: n.tag == 'meta' and n.attrs.get('property') == 'og:title').attrs['content'])
                self.assertIn('Private event — not open to the public.', document.source)
                self.assertNotIn('"@type":"MusicEvent"', document.source)
                row = f'<a class="kc-rd-show-row" href="{path}"><span class="kc-rd-show-venue">Venue</span></a>'
                enriched = Document(enrich_row(row, site, '/'))
                self.assertEqual(expected, enriched.text(enriched.one(lambda n: n.has('kc-rd-event-title'))))

    def test_private_booking_outside_retreat_config_preserves_url_and_expires(self):
        from mobile_discovery import Document
        from location_navigation import public_cards
        from national_discovery import card_records, feature_eligible, home_calendar
        event = dict(id='manual:hog-mob-built-by-the-bid-aiea-2027-01-15',
                     title='Built by the Bid — HOG MOB Prison Concert',
                     startDate='2027-01-15', city='Aiea', state='HI', artists=['Sevin'],
                     admission='private', status='private', officialUrl='https://example.org/flyer')
        path = '/event/built-by-the-bid-hog-mob-prison-concert-2027-01-15-aiea-ee3860/'
        self.assertEqual(event_path(event), path)
        other = dict(event, id='public', city='Honolulu', title='Public concert',
                     status='scheduled', admission='public')
        title = private.display_title(event)
        raw = event_card(event, []) + event_card(other, [])
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            site = root / 'site'
            detail = site / path.strip('/') / 'index.html'
            detail.parent.mkdir(parents=True)
            detail.write_text('<h1>' + event['title'] + '</h1><p>Original details</p>')
            data = json.dumps([event])
            (root / 'events.json').write_text(data)
            private.write_pages(site, root)
            self.assertEqual(detail.read_text(), '<h1>' + title + '</h1><p>Original details</p>')
            self.assertEqual((root / 'events.json').read_text(), data)
            html = private.label_cards(raw, root)
            self.assertEqual(private.label_cards(html, root), html)
            self.assertIn(event_card(other, []), html)
            self.assertEqual(set(public_cards(html)), {event_path(other)})
            cards = card_records(html)
            self.assertFalse(feature_eligible(cards[0]))
            self.assertTrue(feature_eligible(cards[1]))
            self.assertEqual(len(home_calendar({'active': cards})), 2)
            link = next(n for n in Document(html).nodes if n.has('official-button'))
            self.assertEqual(link.attrs['href'], path)
            catalog = {'asOf': '2027-01-15', 'shows': [{'path': path, 'name': title}]}
            self.assertEqual(private.verify_listing_labels(catalog, html, root), 1)
            with self.assertRaises(AssertionError):
                private.verify_listing_labels(catalog, raw, root)
            with self.assertRaises(AssertionError):
                private.verify_listing_labels(dict(catalog, shows=[]), html, root)
            (root / 'events.json').rename(root / 'supplemental-events.json')
            self.assertEqual(private.label_cards(raw, root), html)
            catalog = {'asOf': '2027-01-16', 'shows': []}
            self.assertEqual(private.verify_listing_labels(catalog, '', root), 0)

    def test_existing_private_title_label_is_not_duplicated(self):
        self.assertEqual(private.display_title({'title': 'AMPLIFY (Private Event)'}),
                         'AMPLIFY (Private Event)')

    def test_expired_private_dates_are_not_restored_to_upcoming_feeds(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / 'config').mkdir()
            (root / 'config/private-events.json').write_text(json.dumps(private.records()))
            (root / 'events.json').write_text('[]')
            self.assertEqual(private.apply(root, as_of='2027-02-14'), 0)
            self.assertEqual(json.loads((root / 'events.json').read_text()), [])

    def test_all_existing_urls_explain_private_admission_without_ticket_offers(self):
        with tempfile.TemporaryDirectory() as tmp:
            site = Path(tmp)
            paths = private.write_pages(site)
            self.assertEqual(len(paths), 6)
            for path in paths:
                text = (site / path.strip('/') / 'index.html').read_text()
                self.assertIn('Private event — not open to the public.', text)
                self.assertIn('Explore public shows', text)
                self.assertNotIn('bandsintown.com', text)
                self.assertNotIn('"@type":"MusicEvent"', text)
                self.assertNotIn('EventCancelled', text)
                self.assertNotIn('EventPostponed', text)
            for event in private.records():
                self.assertIn(event_path(event), paths)
                from finalize_artist_schedule_years import event_dates
                start, end = event_dates(site, '<a href="' + event_path(event) + '">')
                self.assertEqual(start.isoformat(), event['startDate'])
                self.assertEqual(end, start)


if __name__ == '__main__':
    unittest.main()
