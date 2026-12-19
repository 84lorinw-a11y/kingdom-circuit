"""Protect existing discovery dates and prevent an unrelated name-only import."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import catalog_removals as policy


class SourceReplayTests(unittest.TestCase):
    def test_preserve_evidence_and_previously_published_date(self):
        marv = dict(id="bandsintown:1041284150", startDate="2027-02-11", artists=["MARV"],
                    bandsintownArtistId="213893", bandsintownIdentity="exact_name_or_alias")
        ignite = dict(id="official:cde1a2706c5bce21d85d", startDate="2027-01-28", artists=["1K Phew"],
                      city="Austell", state="GA", firstSeen="2026-12-19T11:19:59Z")
        other = dict(marv, id="bandsintown:other")
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            history = root / "event-history.json"
            primary = root / "events.json"
            secondary = root / "supplemental-events.json"
            primary.write_text(json.dumps([ignite]))
            secondary.write_text(json.dumps([marv, other]))
            history.write_text(json.dumps({"events": [{"event": marv}, {"event": ignite}]}))
            before = history.read_bytes()
            for _ in range(2):
                policy.apply(root)
                self.assertEqual(before, history.read_bytes())
                self.assertEqual([other], json.loads(secondary.read_text()))
                self.assertEqual([dict(ignite, firstSeen="2026-12-12T11:19:38Z")],
                                 json.loads(primary.read_text()))
        self.assertFalse(policy.misattributed_event(dict(marv, bandsintownIdentity="configured_id")))
        for event in (dict(ignite, firstSeen="2026-12-01"), dict(ignite, startDate="2027-01-29")):
            self.assertEqual(event, policy.public_event(event))
