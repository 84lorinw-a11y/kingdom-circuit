import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from archive_artwork_assets import DEFAULT_RETIRED, artwork_references, prune_archived_artwork


class ArchivedArtworkTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.site = self.root / '_site'
        self.retired = self.root / 'retired.json'
        self.retired.write_text('{}')

    def put(self, name, contents):
        path = self.site / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(contents)
        return name

    def asset(self, name):
        return self.put('assets/events/' + name, b'source:' + name.encode())

    def digest(self, original):
        return hashlib.sha256((self.site / original).read_bytes()).hexdigest()[:24]

    def prune(self, names, ids=()):
        return prune_archived_artwork(self.site, names, ids, retired_originals=self.retired)

    def test_image_references(self):
        digest = '169d8a30b4c3d5b6bd53255a'
        page = (r'<a href="https:\/\/kingdomcircuit.com\/assets\/events\/concert.png?d=2">'
                + f'<img src="/assets/optimized/{digest}-w320.webp" srcset="{digest}-w640.webp 640w"></a>'
                + '<meta content="%2Fassets%2Fevents%2Fmy%20show.jpg">')
        self.assertEqual(artwork_references(page), ({'assets/events/concert.png', 'assets/events/my show.jpg'}, {digest}))

    def test_drop_archive_families_and_keep_artist_event_game_and_other_uses(self):
        old, artist, future, game, shared, independent = [self.asset(name + '.jpg') for name in
                                                          ('old', 'artist', 'future', 'game', 'shared', 'independent')]
        names = [old, artist, future, game, shared, independent]
        ids = {name: self.digest(name) for name in names}
        remote_archive = 'a' * 24
        entries = []
        for digest in [*ids.values(), remote_archive]:
            variants = [self.put(f'assets/optimized/{digest}-w{width}.webp', b'webp') for width in (320, 640)]
            entries.append({'id': digest, 'variants': [{'file': f} for f in variants]})
        manifest = self.put('assets/optimized/manifest.json', json.dumps({'images': entries, 'uniqueOptimizedImageCount': len(entries)}).encode())
        self.put('assets/artists/different-name.png', (self.site / shared).read_bytes())
        self.put('artists/profile/index.html', f'<img src="/assets/optimized/{ids[artist]}-w320.webp">'.encode())
        self.put('events.json', json.dumps([{'image': '../' + future}]).encode())
        self.put('chh-show-night/deck.js', b'const imageName = "game.jpg";')
        self.put('audits/discovery.md', f'Historic original `{old}`. [See flyer](/{independent})'.encode())
        self.put('publication-manifest.json', json.dumps(names).encode())
        self.put('event/previous/index.html', b'<h1>Previous concert</h1><p>December 2: artist, address, venue, start time</p>')
        result = self.prune(names, [remote_archive])
        self.assertEqual(result['originalsRemoved'], 2)
        self.assertEqual(result['variantsRemoved'], 4)
        self.assertFalse((self.site / old).exists())
        self.assertFalse((self.site / shared).exists())
        self.assertTrue((self.site / 'assets/artists/different-name.png').exists())
        self.assertTrue(all((self.site / name).exists() for name in (artist, future, game, independent)))
        self.assertIn('artist, address', (self.site / 'event/previous/index.html').read_text())
        updated = json.loads((self.site / manifest).read_text())
        self.assertEqual(updated['uniqueOptimizedImageCount'], len(entries) - 2)
        self.assertEqual({r['id'] for r in updated['images']}, set(ids.values()) - {ids[old]})
        for row in updated['images']:
            self.assertTrue(all((self.site / v['file']).is_file() for v in row['variants']))
        self.assertEqual(self.prune(names, [remote_archive])['variantsRemoved'], 0)

    def test_retired_hash_is_rechecked_and_unrelated_unreferenced_assets_survive(self):
        old, changed, other, reused = [self.asset(n + '.png') for n in ('past', 'past-changed', 'orphan-elsewhere', 'reused')]
        self.retired.write_text(json.dumps({r: hashlib.sha256((self.site / r).read_bytes()).hexdigest() for r in (old, changed, reused)}))
        self.put(changed, b'new future flyer')
        self.put('artists/index.html', f'<img src="../{reused}">'.encode())
        res = self.prune([])
        self.assertEqual(res['originalsRemoved'], 1)
        self.assertEqual(res['historicalHashMismatches'], [changed])
        self.assertFalse((self.site / old).exists())
        self.assertTrue(all((self.site / p).exists() for p in (other, reused, changed)))

    def test_repository_and_path_traversal_rejected_before_deleting(self):
        old = self.asset('past.jpg')
        with self.assertRaises(ValueError):
            self.prune([old, 'assets/events/../../live.jpg'])
        (self.site / '.git').mkdir()
        with self.assertRaises(ValueError):
            self.prune([old])
        self.assertTrue((self.site / old).is_file())

    def test_reviewed_retired_originals_have_exact_digests(self):
        approved = json.loads(DEFAULT_RETIRED.read_text())
        self.assertEqual(len(approved), 69)
        for digest in approved.values():
            self.assertRegex(digest, '^[a-f0-9]{64}$')


if __name__ == '__main__':
    unittest.main()
