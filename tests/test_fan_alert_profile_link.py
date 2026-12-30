"""Test the optional static profile invitation using the publication's normal renderer."""
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import artist_engagement as eng


class ProfileAlertLinks(unittest.TestCase):
    def test_config_controls_rendered_profile_link_and_preserves_existing_website(self):
        rel = 'artists/example/index.html'
        artist = {'path': '/artists/example/', 'name': 'Example', 'shows': [], 'empty': False}
        html = b'<html><head></head><body><h1>Example</h1><div class="kc-rd-profile-actions"><a href="https://example.org">Official website</a></div></body></html>'
        with tempfile.TemporaryDirectory() as directory, patch.object(eng, 'ROOT', Path(directory)):
            cfg = Path(directory) / 'scripts/fan-alerts/profile-entry.json'
            cfg.parent.mkdir(parents=True)
            for enabled in [False, True, False]:
                cfg.write_text(json.dumps({'enabled': enabled, 'origin':'https://alerts.kingdomcircuit.com'}))
                result = eng.transform(rel, html, {'artists':{rel:artist}, 'count':0, 'alertOrigin':eng.profile_alert_origin()}).decode()
                self.assertIn('<a href="https://example.org">Official website</a>', result)
                self.assertEqual(result.count('data-kc-fan-alert'), int(enabled))
                if enabled:
                    self.assertIn('href="https://alerts.kingdomcircuit.com/?artist=example"', result)
            cfg.unlink()
            self.assertEqual(eng.profile_alert_origin(), '')


if __name__ == '__main__': unittest.main()
