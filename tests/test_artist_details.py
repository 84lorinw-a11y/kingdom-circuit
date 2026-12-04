import importlib.util
import datetime as dt
import hashlib
import json
from pathlib import Path
import re
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location('artist_details', ROOT / 'scripts/finalize_artist_details.py')
details = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(details)


class ArtistDetailsTests(unittest.TestCase):
    def test_responsive_crop_is_opt_in_and_preserves_other_image_attributes(self):
        image = ('<img class="kc-rd-profile-img" src="small.webp" '
                 'srcset="small.webp 320w, large.webp 1600w" sizes="100vw" '
                 'alt="Artist &amp; Friends" loading="eager" fetchpriority="high" '
                 'data-sizes="preserve" width="1200" height="1500">')
        entry = {'desktop': {'window': [0, 0, .5, 1]},
                 'mobile': {'window': [0, 0, .4, 1]}}
        with patch.dict(details.PROFILE_FRAMING, {'example': entry}):
            self.assertEqual(details.responsive_crop_sizes(image, 'example'), image)
            entry['responsiveCrop'] = True
            expected = image.replace('sizes="100vw"',
                                     'sizes="(max-width: 720px) 250vw, 200vw"')
            after = details.responsive_crop_sizes(image, 'example')
            self.assertEqual(after, expected)
            self.assertEqual(details.responsive_crop_sizes(after, 'example'), after)
            self.assertEqual(details.responsive_crop_sizes(image, 'unconfigured'), image)
            without_sizes = image.replace(' sizes="100vw"', '')
            self.assertIn('sizes="(max-width: 720px) 250vw, 200vw"',
                          details.responsive_crop_sizes(without_sizes, 'example'))

    def test_invalid_responsive_crop_widths_fail_before_publication(self):
        image = '<img class="kc-rd-profile-img" src="portrait.jpg">'
        for width in (0, -1, 1.1, 1e-310, float('nan'), float('inf'), '0.5', None, True):
            for view in ('desktop', 'mobile'):
                with self.subTest(width=width, view=view), patch.dict(details.PROFILE_FRAMING, {
                    'example': {'responsiveCrop': True, view: {'window': [0, 0, width, 1]}}
                }):
                    with self.assertRaises(ValueError):
                        details.responsive_crop_sizes(image, 'example')

    def test_responsive_crop_render_keeps_desktop_source_and_final_gate_is_repeat_safe(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, before = self.fixture(site)
            original = b'approved original bytes'
            (site / 'photo.jpg').write_bytes(original)
            image = ('<img class="kc-rd-profile-img" src="small.webp" '
                     'srcset="small.webp 320w, large.webp 1600w" sizes="100vw" '
                     'alt="Artist" fetchpriority="high">')
            before = before.replace('<img src="portrait.jpg">', image)
            entry = {'artist': 'Artist', 'imageSha256': hashlib.sha256(original).hexdigest(),
                     'responsiveCrop': True,
                     'desktop': {'originalSource': True, 'window': [0, 0, .5, 1],
                                 'ratio': 1, 'nameSize': 5},
                     'mobile': {'window': [0, 0, .4, 1], 'ratio': 1, 'nameSize': 5}}
            with patch.dict(details.PROFILE_FRAMING, {'example': entry}), patch.dict(
                    details.PORTRAITS, {'Artist': {'asset': 'photo.jpg'}}):
                after = details.render_profile(site, profile, before, '/')
                expected_image = image.replace('sizes="100vw"',
                                               'sizes="(max-width: 720px) 250vw, 200vw"')
                self.assertIn('<picture data-kc-desktop-original>'
                              '<source media="(min-width: 721px)" srcset="/photo.jpg">'
                              + expected_image + '</picture>', after)
                self.assertEqual(details.render_profile(site, profile, after, '/'), after)
                profile.write_text(after)
                details.check(site)
                profile.write_text(after.replace('sizes="(max-width: 720px) 250vw, 200vw"',
                                                 'sizes="100vw"'))
                with self.assertRaisesRegex(ValueError, 'responsive crop sizes'):
                    details.check(site)

    def test_desktop_original_preserves_mobile_image_and_is_repeat_safe(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            original = b'approved original bytes'
            (site / 'photo.jpg').write_bytes(original)
            image = '<img class="kc-rd-profile-img" src="small.webp" srcset="small.webp 320w, large.webp 960w" sizes="100vw" alt="Artist">'
            entry = {'artist': 'Artist', 'imageSha256': hashlib.sha256(original).hexdigest(),
                     'desktop': {'originalSource': True}}
            with patch.dict(details.PROFILE_FRAMING, {'example': entry}), patch.dict(
                    details.PORTRAITS, {'Artist': {'asset': 'photo.jpg'}}):
                after = details.profile_original(image, 'example', site, '/')
                self.assertIn('<source media="(min-width: 721px)" srcset="/photo.jpg">', after)
                self.assertIn(image, after)
                self.assertEqual(details.profile_original(after, 'example', site, '/'), after)
                self.assertEqual(details.profile_original(image, 'unconfigured', site, '/'), image)
                (site / 'photo.jpg').write_bytes(b'unapproved replacement')
                with self.assertRaises(ValueError):
                    details.profile_original(image, 'example', site, '/')

    def test_profile_windows_preserve_original_image_proportions(self):
        portraits = json.loads((ROOT / 'config/artist-portraits.json').read_text())
        for slug, entry in details.PROFILE_FRAMING.items():
            with self.subTest(artist=slug):
                portrait = portraits[entry['artist']]
                self.assertEqual(entry['imageSha256'], portrait['sha256'],
                                 'Recheck framing when the approved photo changes')
                for view in ('desktop', 'mobile'):
                    frame = entry.get(view, {})
                    if 'window' not in frame:
                        continue
                    x, y, width, height = frame['window']
                    self.assertGreaterEqual(x, 0)
                    self.assertGreaterEqual(y, 0)
                    self.assertLessEqual(x + width, 1.000002)
                    self.assertLessEqual(y + height, 1.000002)
                    displayed_ratio = frame['ratio'] * height / width
                    image = entry.get('profilePortrait') or portrait
                    self.assertAlmostEqual(displayed_ratio, image['width'] / image['height'], places=5)

    def test_alternate_profile_portrait_updates_all_devices_and_previous_markup(self):
        from PIL import Image
        from artist_portraits import decode_image

        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            (site / 'assets').mkdir()
            file = site / 'assets/alternate.jpg'
            Image.new('RGB', (800, 801), 'navy').save(file)
            width, height = decode_image(file)
            alternate = {'asset': 'assets/alternate.jpg', 'width': width, 'height': height,
                         'sha256': hashlib.sha256(file.read_bytes()).hexdigest()}
            frame = {'window': [0, 0, 1, 1], 'ratio': width / height, 'nameSize': 6}
            entry = {'artist': 'Example', 'profilePortrait': alternate, 'limitToNativeWidth': True,
                     'desktop': dict(frame, maxWidth=600), 'mobile': dict(frame, maxWidth=420)}
            image = '<img class="kc-rd-profile-img" src="thumb.webp" srcset="thumb.webp 150w" alt="Example">'
            meta = ('<meta property="og:image" content="https://example.org/thumb.webp">'
                    '<meta content="https://example.org/thumb.webp" name="twitter:image">'
                    '<meta property="og:title" content="Example">')
            schema = {'@type': 'MusicGroup', 'name': 'Example',
                      'url': 'https://example.org/preview/artists/example/', 'image': 'thumb.webp'}
            head = meta + '<script type="application/ld+json">' + json.dumps(schema) + '</script>'
            previous = ('<picture data-kc-desktop-original>'
                        '<source media="(min-width: 721px)" srcset="old.jpg">' + image + '</picture>')
            with patch.dict(details.PROFILE_FRAMING, {'example': entry}):
                result = details.profile_original(head + image, 'example', site, '/preview/')
                self.assertIn('<picture data-kc-profile-original><source width="800" height="801" '
                              'srcset="/preview/assets/alternate.jpg">', result)
                self.assertIn(image, result)
                self.assertEqual(result.count('https://example.org/preview/assets/alternate.jpg'), 3)
                self.assertIn('<meta property="og:title" content="Example">', result)
                self.assertEqual(details.profile_original(head + previous, 'example', site, '/preview/'), result)
                self.assertEqual(details.profile_original(result, 'example', site, '/preview/'), result)
                desktop, mobile = details.framing_css('example').split('@media (max-width: 720px)')
                self.assertIn('max-width: 600px;', desktop)
                self.assertIn('max-width: 420px;', mobile)
                file.write_bytes(b'replacement')
                with self.assertRaisesRegex(ValueError, 'Original profile portrait changed'):
                    details.profile_original(image, 'example', site, '/')

    def test_kevin_mobile_and_unconfigured_profiles_keep_existing_framing(self):
        css = details.framing_css('kevin-kc-campbell')
        self.assertTrue(css.startswith(details.MOBILE_FRAMING['kevin-kc-campbell']))
        self.assertEqual(css.count('@media (max-width: 720px)'), 1)
        self.assertNotIn('mobile', details.PROFILE_FRAMING['kevin-kc-campbell'])
        self.assertEqual(details.framing_css('unconfigured-artist'), '')

    def test_name_only_adjustment_does_not_change_photo_geometry(self):
        with patch.dict(details.PROFILE_FRAMING, {'example': {'mobile': {'nameOnly': True, 'nameSize': 8}}}):
            css = details.framing_css('example')
            self.assertIn('.kc-rd-profile-name', css)
            self.assertNotIn('.kc-rd-profile-visual', css)

    def test_native_width_limit_uses_the_visible_crop_only_when_requested(self):
        frame = {'artist': 'Example', 'limitToNativeWidth': True,
                 'desktop': {'window': [0, 0, .75, 1], 'ratio': .75, 'nameSize': 5},
                 'mobile': {'window': [0, 0, 1, 1], 'ratio': 1, 'nameSize': 5}}
        with patch.dict(details.PROFILE_FRAMING, {'example': frame}), patch.dict(
                details.PORTRAITS, {'Example': {'width': 800}}):
            css = details.framing_css('example')
            self.assertIn('.kc-rd-profile-hero { max-width: 600px;', css)
            self.assertIn('.kc-rd-profile-hero { max-width: 800px;', css)
            del frame['limitToNativeWidth']
            self.assertNotIn('.kc-rd-profile-hero { max-width:', details.framing_css('example'))

    def test_invalid_framing_is_rejected_before_publication(self):
        for window in ([0, 0, 0, 1], [0, float('nan'), 1, 1],
                       [-.1, 0, 1, 1], [0, -.1, 1, 1],
                       [0, 0, 1.1, 1], [0, .2, 1, .9]):
            with self.subTest(window=window), patch.dict(details.PROFILE_FRAMING, {
                'example': {'desktop': {'window': window, 'ratio': 1, 'nameSize': 5}}
            }):
                with self.assertRaises(ValueError):
                    details.framing_css('example')

    def fixture(self, site, base=details.BASE, status='Sold Out'):
        profile = site / 'artists/example/index.html'
        profile.parent.mkdir(parents=True)
        event = site / 'event/example/index.html'
        event.parent.mkdir(parents=True)
        event.write_text('<h1>Example &amp; Friends — Night One</h1>' +
                         (f'<dl><dt>Status</dt><dd>{status}</dd></dl>' if status else ''))
        state = profile.parent / 'florida/index.html'
        state.parent.mkdir()
        state.write_text(f'<link rel="canonical" href="https://example.com{base}artists/example/florida/">'
                         '<h1>Example Concerts in Florida</h1><article class="event-card"></article>')
        source = ('<html><head><title>Existing SEO title 2027</title></head><body>'
                  '<article data-kc-rd-artist-profile><h1 id="kc-rd-artist-name">Example</h1>'
                  '<img src="portrait.jpg"><a href="https://instagram.com/example">Social</a>'
                  f'<a class="kc-rd-next kc-rd-next-show" href="{base}event/example/">'
                  '<span><span class="kc-rd-next-kicker">Next show · APR 2, 2027</span>'
                  '<span class="kc-rd-next-venue">Hall · 7 PM</span></span><span>›</span></a>'
                  '<section class="kc-rd-profile-shows" aria-labelledby="kc-rd-shows-title">'
                  '<h2 id="kc-rd-shows-title">All Example Shows</h2>'
                  f'<a class="kc-rd-show-row" href="{base}event/example/" aria-label="Apr 2, 2027, Miami, Hall">'
                  '<span class="kc-rd-show-date">APR 2<span>2027</span></span>'
                  '<span class="kc-rd-show-place"><strong>Miami, FL</strong>'
                  '<span class="kc-rd-show-venue">Hall</span></span><span class="kc-rd-chevron">›</span></a></section>'
                  '<section data-past-shows-archive><details><summary>Past shows</summary>History</details></section>'
                  '</article></body></html>')
        profile.write_text(source)
        (site / 'assets').mkdir()
        (site / details.CSS).write_text('test stylesheet')
        return profile, source

    def test_preserves_identity_dates_socials_and_archive_and_is_repeat_safe(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, before = self.fixture(site)
            after = details.render_profile(site, profile, before, details.BASE)
            profile.write_text(after)
            self.assertEqual(after, details.render_profile(site, profile, after, details.BASE))
            for fragment in ['<title>Existing SEO title 2027</title>', '<img src="portrait.jpg">',
                             'href="https://instagram.com/example"', 'APR 2<span>2027</span>',
                             '<section data-past-shows-archive><details><summary>Past shows</summary>History</details></section>']:
                self.assertIn(fragment, after)
            self.assertEqual(after.count('class="kc-rd-event-title"'), 2)
            self.assertEqual(after.count('class="kc-rd-event-status"'), 2)
            self.assertEqual(details.check(site), dict(profiles=1, showRows=1, statusRows=1, stateLinks=1))

    def test_only_useful_canonical_state_pages_linked(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, source = self.fixture(site)
            for state, canonical, content in [('empty', 'empty', ''), ('duplicate', 'florida', '<article class="event-card"></article>'),
                                               ('history', 'history', '<article class="past-show-row"></article>')]:
                page = profile.parent / state / 'index.html'
                page.parent.mkdir()
                page.write_text(f'<link rel="canonical" href="{details.BASE}artists/example/{canonical}/">'
                                f'<h1>Example Concerts in {state.title()}</h1>{content}')
            self.assertEqual([label for label, _ in details.state_links(profile, 'Example', details.BASE)], ['Florida', 'History'])

    def test_root_paths_work_without_test_identity(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, source = self.fixture(site, base='/', status='Cancelled')
            after = details.render_profile(site, profile, source, '/')
            profile.write_text(after)
            self.assertNotIn('kingdom-circuit-test', after)
            self.assertIn('>Cancelled</span>', after)
            details.check(site, '/')

    def test_schema_status_and_mixed_offers(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, source = self.fixture(site, status='')
            event = site / 'event/example/index.html'
            for event_type in ['Event', 'MusicEvent', 'Festival']:
                payload = {'@graph': [{'@type': event_type, 'eventStatus': 'https://schema.org/EventPostponed',
                                      'offers': [{'availability': 'https://schema.org/SoldOut'}, {'availability': 'https://schema.org/InStock'}]}]}
                event.write_text('<h1>Show</h1><script type="application/ld+json">' + json.dumps(payload) + '</script>')
                self.assertEqual(details.event_details(site, details.BASE+'event/example/', details.BASE), ('Show', 'Postponed'))

    def test_unknown_status_not_invented_and_empty_profile_supported(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, source = self.fixture(site, status='')
            after = details.render_profile(site, profile, source, details.BASE)
            self.assertNotIn('class="kc-rd-event-status"', after)
            empty = details.ROW.sub('', details.NEXT.sub('', source))
            after = details.render_profile(site, profile, empty, details.BASE)
            profile.write_text(after)
            self.assertEqual(details.check(site)['showRows'], 0)

    def test_scheduled_is_not_an_alert_and_existing_head_whitespace_is_repeat_safe(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, source = self.fixture(site, status='Scheduled')
            source = source.replace('</head>', '\n\n  </head>')
            after = details.render_profile(site, profile, source, details.BASE)
            self.assertNotIn('class="kc-rd-event-status"', after)
            self.assertEqual(after, details.render_profile(site, profile, after, details.BASE))

    def test_final_gate_catches_late_overwrite_wrong_status_and_missing_links(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, before = self.fixture(site)
            after = details.render_profile(site, profile, before, details.BASE)
            for broken in [before, after.replace('Sold Out</span>', 'Available</span>'), details.NAV.sub('', after),
                           after.replace('Example concerts &amp; tour dates', 'Shows')]:
                profile.write_text(broken)
                with self.assertRaises(ValueError):
                    details.check(site)

    def test_missing_event_fails_instead_of_silently_dropping_details(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, source = self.fixture(site)
            (site / 'event/example/index.html').unlink()
            with self.assertRaises(ValueError):
                details.render_profile(site, profile, source, details.BASE)

    def test_final_gate_is_after_all_overlays_and_before_upload(self):
        workflow = (ROOT / '.github/workflows/update-and-deploy.yml').read_text()
        gate = workflow.index('python scripts/finalize_artist_details.py _site --check')
        self.assertGreater(gate, workflow.index('python scripts/verify_owner_roster.py _site'))
        self.assertLess(gate, workflow.index('uses: actions/upload-pages-artifact'))

    def test_production_metadata_indexing_and_analytics_are_preserved(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, source = self.fixture(site)
            metadata = ('<link rel="canonical" href="https://kingdomcircuit.com/artists/example/">'
                        '<meta name="robots" content="index,follow">'
                        '<meta property="og:title" content="Existing SEO title 2027">'
                        '<script>gtag("config","G-N2KK9XF4TJ");</script>'
                        '<script type="application/ld+json">{"@type":"MusicGroup","name":"Example"}</script>')
            source = source.replace('</head>', metadata + '</head>')
            after = details.render_profile(site, profile, source, details.BASE)
            self.assertIn(metadata, after)
            self.assertNotIn('noindex', after)
            self.assertNotIn('kingdom-circuit-test', after)

    def test_existing_next_year_finalizer_remains_repeat_safe(self):
        spec = importlib.util.spec_from_file_location('artist_years', ROOT / 'scripts/finalize_artist_schedule_years.py')
        years = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(years)
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, source = self.fixture(site)
            source = source.replace('APR 2<span>2027</span>', '<span>APR</span><strong>2</strong>')
            event = site / 'event/example/index.html'
            event.write_text(event.read_text() + '<script type="application/ld+json">' +
                             json.dumps({'@type':'MusicEvent','startDate':'2027-04-02'}) + '</script>')
            today = dt.date(2026, 10, 7)
            source = years.patch_profile(source, site, today)
            after = details.render_profile(site, profile, source, details.BASE)
            self.assertEqual(after, details.render_profile(site, profile, after, details.BASE))
            self.assertEqual(after, years.patch_profile(after, site, today))
            self.assertIn('<span class="kc-rd-show-year">2027</span>', after)

    def test_production_manifest_detects_missing_profile_or_row(self):
        with tempfile.TemporaryDirectory() as temp:
            site = Path(temp)
            profile, source = self.fixture(site)
            profile.write_text(details.render_profile(site, profile, source, details.BASE))
            manifest = site / 'assets/live-redesign-manifest.json'
            manifest.write_text(json.dumps({'profilePageCount':1,'profileShowRowCount':1}))
            details.check(site)
            for wrong in [{'profilePageCount':2,'profileShowRowCount':1}, {'profilePageCount':1,'profileShowRowCount':2}]:
                manifest.write_text(json.dumps(wrong))
                with self.assertRaises(ValueError):
                    details.check(site)


if __name__ == '__main__':
    unittest.main()
