import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from archive_text_pages import text_only_archive_html
from apply_social_preview import SOCIAL_PREVIEW_URL
from mobile_discovery import Document


class ArchiveTextTests(unittest.TestCase):
    def test_rich_archive_keeps_facts_and_brand_without_media(self):
        event = {'@type': 'MusicEvent', 'name': 'Concert', 'image': ['/assets/events/f.jpg'],
                 'startDate': '2026-11-20', 'endDate': '2026-11-21', 'performer': [{'name': 'Singer'}],
                 'eventStatus': 'https://schema.org/EventCancelled', 'location': {'name': 'Church'}}
        org = {'@type': 'Organization', 'logo': '/assets/brand.svg', 'name': 'Promoter'}
        data = {'@graph': [event, org]}
        original = f'''<html><head><title>Concert</title><link rel="canonical" href="/event/concert/">
<meta name="robots" content="index,follow"><link rel="icon" href="/favicon.png">
<meta property="og:image:width" content="1200"><meta property="og:image" content="/art.webp">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image:alt" content="Flyer">
<link rel="preload" as="image" href="/art.webp">
<script type="application/ld+json">{json.dumps(data)}</script></head><body>
<header><img src="/assets/brand.svg"></header><main><article class="event-detail">
<div class="event-detail-media"><a class="event-image-enlarge" href="/assets/events/f.jpg">
<picture><source srcset="/art.webp 2x"><img src="/art.webp" onerror="loadFallback()"></picture>
</a></div><div class="event-detail-copy"><h1>Concert</h1><p>Cancelled</p>
<a href="/artists/singer/">Singer</a><a href="https://example.org/show">Official details</a>
</div></article></main></body></html>'''
        cleaned = text_only_archive_html(original)
        self.assertEqual(text_only_archive_html(cleaned), cleaned)
        doc = Document(cleaned)
        self.assertEqual([n.attrs['src'] for n in doc.nodes if n.tag == 'img'], ['/assets/brand.svg'])
        for removed in ('art.webp', '/assets/events/f.jpg', 'loadFallback', 'og:image', 'twitter:image',
                        'event-detail-media', 'event-image-enlarge', 'summary_large_image'):
            self.assertNotIn(removed, cleaned)
        for preserved in ('<title>Concert</title>', 'href="/event/concert/"', 'content="index,follow"',
                          '<p>Cancelled</p>', 'href="/artists/singer/"', 'href="https://example.org/show"',
                          'grid-column:1/-1', 'href="/favicon.png"'):
            self.assertIn(preserved, cleaned)
        script = doc.one(lambda n: n.tag == 'script')
        del event['image']
        self.assertEqual(json.loads(cleaned[script.opening_end:script.closing_start]), data)

    def test_plain_archive_removes_only_flyer(self):
        facts = ('<h1>Festival</h1><p>This date has passed.</p><dl><dt>Recorded date</dt>'
                 '<dd>2026-11-21</dd><dt>Venue</dt><dd>Concert Hall</dd></dl>')
        art = '<img src="/assets/events/festival.png" alt="Festival" loading="lazy">'
        base = f'<main>{facts}{{}}<a href="https://example.com/festival">Original information</a></main>'
        self.assertEqual(text_only_archive_html(base.format(art)), base.format(''))

    def test_archived_fallback_and_full_size_photo_link_are_removed(self):
        raw = ('<main><a href="/artist-photo.JPG?size=full">Open full-size image</a>'
               '<img class="artist-photo" src="/assets/event-fallback.webp">'
               '<a href="/artists/artist/">Artist</a></main>')
        self.assertEqual(text_only_archive_html(raw), '<main><a href="/artists/artist/">Artist</a></main>')

    def test_index_keeps_archive_navigation_and_dates(self):
        links = '<li>Dec 1 · <a href="/event/one/">One</a></li>'
        brand = f'<meta property="og:image" content="{SOCIAL_PREVIEW_URL}"><meta property="og:image:width" content="512">'
        roster = '<script type="application/json" id="kc-fan-artists">[{"portrait":{"src":"/artist.webp"}}]</script>'
        raw = f'<head>{brand}{roster}</head><main class="kc-show-archive"><ul>{links}</ul></main>'
        self.assertEqual(text_only_archive_html(raw), raw)


if __name__ == '__main__':
    unittest.main()
