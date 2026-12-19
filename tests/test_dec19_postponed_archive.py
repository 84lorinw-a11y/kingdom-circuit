"""A postponed show must keep its artwork check and original URL through rollover."""
import datetime
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import add_past_show_archives as archives
from apply_sep13_requested_events import UPSERTS
import build_seo_site as builder
import catalog_removals
import owner_roster
import url_continuity as urls
import verify_show_artwork as artwork


class PostponedArchiveTest(unittest.TestCase):
    def test_miami_detail_and_original_link_at_both_build_stages(self):
        slug = "jimmy-rock-worship-wawa-miami-2026"
        show = dict(UPSERTS[slug], id="manual:" + slug)
        pin, = [p for p in artwork.PINS if p["id"] == slug]
        original = "/event/jimmy-rock-s-rave-and-worship-the-worship-wawa-2026-12-18-miami-17834a/"
        detail = "/event/jingle-bell-rock-with-jimmy-rock-2026-12-18-miami-17834a/"
        self.assertEqual(detail, archives.event_path(show))
        self.assertIn(original, show["legacyEventPaths"])
        for day in ("2026-12-18", "2026-12-19"):
            with self.subTest(day=day), tempfile.TemporaryDirectory() as tmp:
                source = Path(tmp)
                site = source / "_site"
                cutoff = datetime.date.fromisoformat(day)
                with (patch.dict(os.environ, {"KC_CATALOG_DAY": day}),
                      patch.object(builder, "VISIBILITY_CUTOFF", cutoff),
                      patch.object(owner_roster, "ROOT", source),
                      patch.object(catalog_removals, "REVIEW_FILE", source / "config/review-held-events.json"),
                      patch.object(artwork, "ROOT", source),
                      patch.object(artwork, "PINS", [pin])):
                    state = urls.empty_state()
                    state["events"][show["id"]] = {"path": original, "event": show, "sourceIds": []}
                    urls.save(source / urls.STATE_FILE, state)
                    urls.save(source / "config/manual-events.json", [dict(show, id=slug)])
                    urls.save(source / "config/owner-reviewed-roster.json", {"removedArtists": []})
                    for folder in (source, site):
                        urls.save(folder / "config/artists.json", [{"name": "JIMMY ROCK"}])
                        urls.save(folder / "event-history.json", {"events": [{"event": show}]})
                        urls.save(folder / "events.json", [show] if builder.current(show) else [])
                        urls.save(folder / "supplemental-events.json", [])
                    image = site / pin["image"]
                    image.parent.mkdir(parents=True, exist_ok=True)
                    image.write_bytes(b"fixture")
                    if builder.current(show):
                        for path, text in builder.render_event_pages(show, []).items():
                            page = urls.target_file(site, path)
                            page.parent.mkdir(parents=True, exist_ok=True)
                            page.write_text(text)
                    self.assertEqual(urls.target_file(site, original).exists(), day == "2026-12-18")
                    archives.apply_past_show_archives(site)
                    artwork.verify(site)
                    self.assertIn("EventPostponed", urls.target_file(site, detail).read_text())
                    urls.finalize(source, site, today=day)
                    final = urls.target_file(site, original).read_text()
                    self.assertEqual(urls.PageFacts(final).canonical, urls.ORIGIN + original)
                    self.assertIn("This event was postponed", final)
                    self.assertIn("EventPostponed", final)
                    self.assertNotIn("EventCompleted", final)
                    self.assertNotIn('"offers"', final)
                    for alias in {detail, *show["legacyEventPaths"]} - {original}:
                        redirect = urls.PageFacts(urls.target_file(site, alias).read_text())
                        self.assertEqual(redirect.refresh, "0; url=" + urls.ORIGIN + original)
