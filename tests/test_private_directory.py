"""Keep admission visible when the directory switches between static and filtered dates."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import artist_engagement as directory


class PrivateDirectoryTests(unittest.TestCase):
    def test_first_current_show_controls_the_static_label(self):
        artist = '/artists/sevin/'
        text = ('<div class="artist-card-body"><h2><a href="/artists/sevin/">Sevin</a></h2>'
                '<p>2 upcoming shows</p><p class="seo-card-next"><strong>Next:</strong> '
                'Fri, Jan 15, 2027 · Aiea, HI</p></div>')
        schedule = ['/old/', '/inside/', '/outside/']
        ctx = {'asOf': '2027-01-15', 'artists': {'artists/sevin/index.html': {'path': artist, 'shows': schedule}},
               'shows': [{'path': '/old/', 'date': '2027-01-14', 'name': 'Yesterday'},
                         {'path': '/inside/', 'date': '2027-01-15', 'name': 'Built by the Bid (Private Event)'},
                         {'path': '/outside/', 'date': '2027-01-17', 'name': 'Block Party'}]}
        labeled = directory.label_private_directory_dates(text, ctx)
        self.assertEqual(labeled, text.replace('Aiea, HI', 'Aiea, HI · Private Event'))
        self.assertEqual(directory.label_private_directory_dates(labeled, ctx), labeled)
        ctx['asOf'] = '2027-01-16'
        self.assertEqual(directory.label_private_directory_dates(text, ctx), text)

    @unittest.skipUnless(shutil.which('node'), 'Node is required for browser-side rendering')
    def test_filtered_and_fallback_labels(self):
        script = """
          const {catalogArtistShows, nextShowLabel} = require('./assets/artist-filter-fix.js');
          const catalog = {artists: {'/artists/sevin/': ['/inside/', '/outside/']}, shows: [
            {path: '/inside/', date: '2027-01-15', name: 'Built by the Bid (Private Event)', location: 'Aiea, HI'},
            {path: '/outside/', date: '2027-01-17', name: 'Block Party', location: 'Honolulu, HI'}
          ]};
          const shows = catalogArtistShows(catalog, '/artists/sevin/', '2027-01-15');
          shows.push({startDate: '2027-01-15', city: 'Aiea', state: 'HI', admission: 'private'});
          console.log(JSON.stringify(shows.map(nextShowLabel)));
        """
        labels = json.loads(subprocess.check_output(['node', '-e', script], cwd=ROOT))
        self.assertEqual(labels, ['Fri, Jan 15, 2027 · Aiea, HI · Private Event',
                                  'Sun, Jan 17, 2027 · Honolulu, HI',
                                  'Fri, Jan 15, 2027 · Aiea, HI · Private Event'])
