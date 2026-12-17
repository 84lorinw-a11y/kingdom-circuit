"""Check source artwork after the complete production overlay pipeline."""
import html
import hashlib
import json
import re
from pathlib import Path

import build_seo_site as builder
from apply_verified_show_artwork import PINS
from apply_oct2_verified_shows import OWNER_HELD_IDS
from verify_egr_bizzle_updates import uses_image

ROOT = Path(__file__).resolve().parents[1]
RETAINED_STATUSES = {"cancelled", "canceled", "postponed"}


def published_event_path(event: dict, root: Path) -> str:
    """Resolve a retained identity before deriving a URL from mutable details."""
    history = root / "config/url-continuity.json"
    if history.is_file():
        identity = str(event["id"]).removeprefix("manual:")
        records = json.loads(history.read_text())["events"]
        matches = [record for key, record in records.items()
                   if identity in {str(value).removeprefix("manual:")
                                   for value in [key, *record.get("sourceIds", [])]}]
        if matches:
            assert len(matches) == 1, (event["id"], "ambiguous retained URL identity")
            retained = matches[0]
            assert retained["event"]["startDate"] == event["startDate"], (event["id"], "retained URL date")
            href = retained["path"]
            assert re.fullmatch(r"/event/[a-z0-9-]+/", href), (event["id"], "unsafe retained event URL")
            return href
    return builder.event_path(event)


def verify(site: Path):
    roster = json.loads((site / "config/artists.json").read_text())
    curated = {builder.norm(artist["name"]): artist["name"]
               for artist in roster if artist.get("enabled") is not False}
    primary = json.loads((site / "events.json").read_text())
    supplemental = json.loads((site / "supplemental-events.json").read_text())
    rows = builder.merge_events(primary, supplemental)
    # Source artwork pins can outlive a change in public geography. Only exempt
    # an absent page when its actual retained source record is outside scope.
    excluded_ids = {str(row["id"]).removeprefix("manual:")
                    for row in primary + supplemental
                    if not builder.domestic_event(row)}
    by_id = {str(row["id"]).removeprefix("manual:"): row for row in rows}
    targets = {}
    for pin in PINS:
        event = by_id.get(pin["id"])
        if pin["id"] in OWNER_HELD_IDS:
            assert not any(str(row["id"]).removeprefix("manual:") == pin["id"]
                           for row in primary + supplemental), (pin["id"], "held event in public feed")
            seeds = json.loads((ROOT / "config/manual-events.json").read_text())
            history = json.loads((ROOT / "event-history.json").read_text())["events"]
            for label, retained in (("source", seeds),
                                    ("history", [row.get("event", row) for row in history])):
                matches = [row for row in retained
                           if str(row.get("id")).removeprefix("manual:") == pin["id"]
                           and row.get("startDate") == pin["startDate"]]
                assert len(matches) == 1, (pin["id"], "retained held " + label)
                assert matches[0].get("image") == pin["image"], (pin["id"], label, "held artwork")
                assert matches[0].get("imageType") == pin["imageType"], (pin["id"], label, "held image type")
            assert (site / pin["image"]).is_file(), (pin["id"], "missing retained held artwork")
            continue
        if not event and builder.norm(pin.get("status")) in RETAINED_STATUSES:
            # Inactive shows leave public discovery feeds but retain an archive
            # page and their approved artwork. Verify that page, not an active card.
            seeds = json.loads((ROOT / "config/manual-events.json").read_text())
            event = next((e for e in seeds if str(e.get("id")).removeprefix("manual:") == pin["id"]
                          and e.get("startDate") == pin["startDate"]), None)
        if not event:
            assert not builder.current(pin) or pin["id"] in excluded_ids, (pin["id"], "missing active event")
            continue
        assert event["startDate"] == pin["startDate"], (pin["id"], "date changed")
        image_path = event["image"].lstrip("/")
        digest = hashlib.sha256((site / pin["image"]).read_bytes()).hexdigest()[:24]
        assert image_path == pin["image"] or re.fullmatch(
            rf"assets/optimized/{digest}-w\d+\.webp", image_path
        ), (pin["id"], "feed image", {"actual": image_path, "approved": pin["image"], "approved_sha24": digest})
        assert event["imageType"] == pin["imageType"], (pin["id"], "image type")
        href = (published_event_path(event, ROOT)
                if builder.norm(pin.get("status")) in RETAINED_STATUSES
                else builder.event_path(event))
        targets[href] = pin
        text = (site / href.strip("/") / "index.html").read_text()
        if (pin["id"] == "jimmy-rock-worship-wawa-miami-2026"
                and pin["startDate"] == "2026-12-18" and pin.get("status") == "postponed"):
            # Before URL preservation the original Rave and Worship slug points to
            # Jingle Bell Rock. Check the notice and the actual poster at its target.
            # After preservation the original permalink itself holds the detail.
            assert href == "/event/jimmy-rock-s-rave-and-worship-the-worship-wawa-2026-12-18-miami-17834a/", "Miami permanent URL changed"
            detail = builder.event_path(dict(event, id="manual:" + pin["id"]))
            assert detail == "/event/jingle-bell-rock-with-jimmy-rock-2026-12-18-miami-17834a/", "Miami archive identity changed"
            targets[detail] = pin
            if "location.replace" in text and detail in text:
                assert href in event["legacyEventPaths"] and "postponed" in text.lower(), "Miami alias notice"
                assert ('href="' + detail + '"') in text or ('href="https://kingdomcircuit.com' + detail + '"') in text, "Miami alias link"
                text = (site / detail.strip("/") / "index.html").read_text()
            assert "Jingle Bell Rock" in text and "postponed" in text.lower(), "Miami event notice"
        if builder.norm(pin.get("status")) in RETAINED_STATUSES:
            postponed = builder.norm(pin.get("status")) == "postponed"
            expected = {"postponed"} if postponed else {"cancelled", "canceled"}
            assert event.get("status") in expected, (pin["id"], "retained status")
            schema_status = "EventPostponed" if postponed else "EventCancelled"
            label = "postponement" if postponed else "cancellation"
            assert 'https://schema.org/' + schema_status in text, (pin["id"], "missing " + label)
        if pin.get("officialUrl"):
            assert event["officialUrl"] == pin["officialUrl"], (pin["id"], "primary source")
            assert event["ticketUrl"] == pin["ticketUrl"], (pin["id"], "ticket destination")
            assert html.escape(pin["officialUrl"], quote=True) in text, (pin["id"], "source link")
        media = re.search(r'<div\b[^>]*class="[^"]*event-detail-media[^>]*>.*?</div>', text, re.S)
        assert media and uses_image(media[0], site, pin["image"]), (pin["id"], "detail artwork")
        css = "event-artwork" if pin["imageType"] == "event_artwork" else "artist-photo"
        assert css in media[0], (pin["id"], "image framing")
        if "advertisedBilling" in pin:
            billing = html.unescape(re.search(r'<p class="artist-line">(.*?)</p>', text, re.S)[1])
            assert event["advertisedBilling"] == pin["advertisedBilling"]
            assert all(name in billing for name in pin["advertisedBilling"]), (pin["id"], "missing flyer performer")
            # A formerly unlinked performer can later join the reviewed roster.
            # Validate the current roster instead of a historical five-person bill.
            for name in pin["advertisedBilling"]:
                canonical = curated.get(builder.norm(name))
                path = builder.artist_path(canonical or name)
                linked = f'href="{path}"' in billing
                assert linked == bool(canonical), (pin["id"], name, "curated profile link")
                if canonical:
                    assert (site / path.strip("/") / "index.html").is_file(), (name, "missing artist page")
            schemas = [json.loads(raw) for raw in re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S)]
            schema = next(s for s in schemas if s.get("@type") in {"MusicEvent", "Event", "Festival"})
            assert all(name in json.dumps(schema["performer"]) for name in pin["advertisedBilling"])
    checked_cards = 0
    for page in site.rglob("*.html"):
        for card in re.findall(r'<article\b[^>]*data-event-card[^>]*>.*?</article>', page.read_text(), re.S):
            href = re.search(r'href="(/event/[^\"]+)"', card)
            pin = targets.get(href[1]) if href else None
            if pin:
                assert builder.scheduled(pin), (page, pin["id"], "cancelled show in discovery")
                assert uses_image(card, site, pin["image"]), (page, pin["id"], "discovery artwork")
                if "advertisedBilling" in pin:
                    assert all(name in html.unescape(card) for name in pin["advertisedBilling"])
                checked_cards += 1
    print(f"Verified official artwork on {len(targets)} show pages and {checked_cards} discovery cards")


if __name__ == "__main__":
    import sys
    verify(Path(sys.argv[1]))
