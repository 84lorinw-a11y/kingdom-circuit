#!/usr/bin/env python3
"""September 13 requested verified event import: selected shows, CJ Emulous, and JIMMY ROCK."""
from __future__ import annotations
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIT = "2026-09-13"
JIMMY_IMAGE = "assets/artists/jimmy-rock-primary.webp"
JIMMY_MIAMI_EVENT_IMAGE = "assets/events/jingle-bell-rock-miami-2026-12-18-326977080d.webp"
JIMMY_MIAMI_DECEMBER_POST = "https://www.instagram.com/p/Dg0SY0UMTtQ/"
JIMMY_DENVER_EVENT_IMAGE = "assets/events/jimmy-rock-rave-worship-denver-2026.jpg"
JIMMY_DALLAS_EVENT_IMAGE = "assets/events/jimmy-rock-rave-worship-dallas-2026.webp"
BOISE_EVENT_IMAGE = "assets/events/boise-invasion-2026.jpg"
JIMMY_MIAMI_RESCHEDULE_POST = "https://www.instagram.com/p/DdXLDe-BpRK/"
JIMMY_MIAMI_OLD_PATH = (
    "/event/jimmy-rock-s-rave-and-worship-the-worship-wawa-"
    "2026-09-18-miami-17834a/"
)
FORCE_OFFICIAL_URL_IDS = {"jimmy-rock-worship-wawa-miami-2026", "oasis-ministry-qbelv-new-york-2026"}


def load(p): return json.loads(Path(p).read_text(encoding="utf-8"))
def save(p, v): Path(p).write_text(json.dumps(v, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
def norm(v): return str(v or "").strip().casefold()
def src(name, url, authority, priority=100):
    return {"name": name, "url": url, "type": "manual_verified", "authority": authority, "priority": priority}


def E(title, date, city, state, artists, official, source_name, *, venue="Venue not provided", address="", event_type="concert",
      headliner=None, ticket="", time="", tz="", end_date="", end_time="", doors="", image="", image_type="fallback",
      image_override=False, price="", authority="artist_calendar", confidence="high", notes="", advertised=None, extra=None, **fields):
    d = {
        "title": title, "startDate": date, "startTime": time, "timezone": tz,
        "venue": venue, "address": address, "city": city, "state": state, "country": "US",
        "artists": artists, "headliner": headliner or artists[0], "eventType": event_type, "status": "scheduled",
        "ticketUrl": ticket, "officialUrl": official, "image": image, "imageType": image_type,
        "imagePosition": fields.pop("imagePosition", "center"), "imageOverride": image_override,
        "price": price, "lineupExplicit": fields.pop("lineupExplicit", True), "authority": authority,
        "confidence": confidence, "sourceName": source_name,
        "sources": [src(source_name, official, authority, 112 if authority.startswith("official") else 100)],
        "auditVerified": AUDIT,
    }
    if ticket and ticket != official:
        d["sources"].append(src("Official ticket / RSVP", ticket, "venue_ticket", 94))
    if extra: d["sources"].extend(extra)
    if end_date: d["endDate"] = end_date
    if end_time: d["endTime"] = end_time
    if doors: d["doorsTime"] = doors
    if notes: d["notes"] = notes
    if advertised: d["advertisedBilling"] = advertised
    d.update(fields)
    return d


UPSERTS = {
    "boise-invasion-2026": E(
        "Grand Opening | The Whosoevers | Boise Invasion", "2026-09-26", "Boise", "ID", ["Kurtis Hoppie", "JIMMY ROCK"],
        "https://www.tickettailor.com/events/thewhosoevers/2302169", "Official Ticket Tailor listing",
        venue="The Whosoevers HQ", address="20 S Auto Dr", time="17:30", doors="17:30", tz="America/Boise",
        ticket="https://www.tickettailor.com/events/thewhosoevers/2302169", price="Outdoor pre-show/overflow free; indoor event sold out",
        authority="venue_ticket", image=BOISE_EVENT_IMAGE, image_type="event_artwork", image_override=True,
        imageSource="The Whosoevers official Ticket Tailor listing",
        imageSourceUrl="https://www.tickettailor.com/events/thewhosoevers/2302169",
        advertised=["P.O.D.", "Lacey Sturm", "Ryan Ries", "Kurtis Hoppie", "JIMMY ROCK"], soldOut=True,
        ticketAvailability="sold_out", preShowTime="17:00",
        notes="Free outdoor pre-show block party and main-event overflow begins at 5:00 PM. Indoor doors open at 5:30 PM and the indoor ticket listing is sold out. JIMMY ROCK is billed for the after party."
    ),
    "oasis-ministry-qbelv-new-york-2026": E(
        "Oasis Ministry — QBELV Tour 2026", "2026-09-27", "New York", "NY", ["Alex Zurdo"],
        "https://www.boletosexpress.com/oasis-ministry-s/88341/", "United Palace / Boletos Express official listing",
        venue="United Palace", address="4140 Broadway", time="19:00", doors="17:30", tz="America/New_York",
        ticket="https://www.boletosexpress.com/oasis-ministry-s/88341/", authority="venue_ticket",
        advertised=["Oasis Ministry", "Lisney De Font", "Alex Zurdo"],
        image="assets/events/oasis-ministry-qbelv-new-york-2026-09-27.jpg", image_type="event_artwork", image_override=True,
        imageSource="Boletos Express updated official event poster",
        imageSourceUrl="https://www.boletosexpress.com/events/883/88341.jpg?v=1790378696",
        status="rescheduled", previousStartDate="2026-09-26", startDateTime="2026-09-27T19:00:00-04:00",
        firstSeen="2026-09-13T18:39:20Z", auditVerified="2026-09-26", postalCode="10033",
        legacyEventPaths=["/event/oasis-ministry-qbelv-tour-2026-2026-09-26-new-york-d3b318/"],
        legacyEventNotice="This concert has moved to Sunday, September 27, 2026 at 7:00 PM at United Palace.",
        notes="The current NEW DATE/TIME header and revised September 27 poster confirm September 27 at 7:00 PM. Older text lower on the ticket page still describes the superseded schedule."
    ),
    "open-skies-topeka-2026": E(
        "Open Skies — Bethel Music with KB", "2026-09-26", "Topeka", "KS", ["KB"],
        "https://evergyplaza.com/event/open-skies/", "Evergy Plaza official event", venue="Evergy Plaza",
        address="630 S Kansas Ave", time="18:00", end_time="21:00", tz="America/Chicago",
        ticket="https://evergyplaza.com/event/open-skies/", price="Free", authority="official_event",
        image="https://evergyplaza.com/wp-content/uploads/2026/08/open-skies-1.jpg", image_type="event_artwork", image_override=True,
        advertised=["Bethel Music", "KB"]
    ),
    "one-day-fall-festival-aurora-2026": E(
        "ONE DAY Fall Festival 2026 — Evening Concert", "2026-10-10", "Aurora", "CO", ["Petrina DeLacey", "JBthaPreacher"], "https://onedaydenver.org/",
        "ONE DAY official festival site", venue="Colorado UpLift Community Campus", address="1500 S Dayton St", event_type="festival",
        time="16:30", end_time="20:05", tz="America/Denver", ticket="https://partiful.com/e/SK3SE7vXIs9rYlPcW0hZ", price="Free",
        authority="official_festival", performanceWindow="16:30-20:05",
        advertised=["Petrina DeLacey", "JBthaPreacher", "Cyfë II", "Grace Runkle", "Way?"],
        officialBill=["Petrina DeLacey", "JBthaPreacher", "Cyfë II", "Grace Runkle", "Way?"],
        notes="Owner requested an evening-concert listing focused on Petrina DeLacey and JBthaPreacher. The organizer's current program runs 4:30–8:05 PM, with 4:30 PM doors. Serin Oh performs in a separate afternoon block."
    ),
    "kelo-worship-after-christmas-jacksonville-2026": E(
        "Kelo Cho Presents: The Worship After Christmas", "2026-12-26", "Jacksonville", "FL", ["Kelo", "Legit"],
        "https://murrayhilltheatre.com/event/kelo-cho-presents-the-worship-after-christmas/", "Murray Hill Theatre official event",
        venue="Murray Hill Theatre", address="932 Edgewood Ave S", time="19:00", doors="18:30", tz="America/New_York", price="$15",
        ticket="https://www.eventbrite.com/e/kelo-cho-presents-the-worship-after-christmas-tickets-1992972194483", authority="official_event",
        advertised=["Kelo Cho", "Legit"], auditVerified="2026-12-15",
        publicDescription="Kelo Cho headlines this all-ages Christmas concert with a live performance by Christian rapper Legit.",
        extra=[src("Legit confirms his live performance at Murray Hill Theatre", "https://www.instagram.com/p/Dg-1b_GjCeF/", "official_artist", 130)]
    ),
    "cj-emulous-shiloh-church-sierra-vista-2026": E(
        "Shiloh Church with CJ Emulous", "2026-09-20", "Sierra Vista", "AZ", ["CJ Emulous"],
        "https://www.cjemulous.com/event-details/shiloh-church-w-cj-emulous", "CJ Emulous official calendar",
        venue="Shiloh Christian Ministries", address="1519 S Ave Del Sol", event_type="church", tz="America/Phoenix",
        notes="Church appearance. Artist calendar publishes 7:00 PM, but the main time is left blank pending independent local-time confirmation."
    ),
    "cj-emulous-access-granted-retreat-winters-2026": E(
        "Access Granted Marriage Retreat with Psalm Bird & CJ Emulous", "2026-09-25", "Winters", "CA", ["CJ Emulous"],
        "https://www.cjemulous.com/event-details/access-granted-marriage-retreat-w-psalm-bird-cj-emulous", "CJ Emulous official calendar",
        venue="Hotel Winters", address="12 Abbey St", event_type="retreat", tz="America/Los_Angeles", advertised=["Psalm Bird", "CJ Emulous"],
        admissionNotes="Marriage retreat; RSVP/registration applies. The public artist listing does not state broader public-admission eligibility; confirm eligibility with the organizer.",
        notes="Retreat appearance, not categorized as a public concert. Published artist-calendar time is left blank pending independent local-time confirmation."
    ),
    "cj-emulous-sac-town-give-back-west-sacramento-2026": E(
        "The Sac Town Give Back", "2026-10-17", "West Sacramento", "CA", ["CJ Emulous"],
        "https://www.cjemulous.com/event-details/the-sac-town-give-back", "CJ Emulous official calendar",
        venue="Drake's / The Barn", address="985 Riverfront St", event_type="appearance", tz="America/Los_Angeles",
        time="12:00", end_time="17:00", price="Free", auditVerified="2026-10-15",
        extra=[src("AMR Productions / Beats4Hope official CJ Emulous flyer", "https://www.instagram.com/reel/DeVFDDhK_fm/", "official_promoter")],
        notes="Free, family-friendly community give-back event benefiting Sacramento Loaves & Fishes, with a special performance by CJ Emulous. The organizer's flyer confirms the event runs noon–5 PM; CJ's individual set time is not announced."
    ),
    "cj-emulous-new-mainstream-miami-2026-11-05": E(
        "New Mainstream Tour — Miles Minnick, Tommy Zuko & CJ Emulous", "2026-11-05", "Miami", "FL",
        ["Miles Minnick", "Tommy Zuko", "CJ Emulous"],
        "https://www.cjemulous.com/event-details/new-mainstream-tour-w-miles-minnick-tommy-zuko-23", "CJ Emulous official New Mainstream Tour calendar",
        headliner="Miles Minnick", tz="America/New_York", ticket="https://milesminnick.com/tour",
        notes="Official artist calendar confirms the date and Miami, but no venue. Time is left blank pending local venue/ticket confirmation."
    ),
    "cj-emulous-new-mainstream-jacksonville-2026-11-08": E(
        "New Mainstream Tour — Miles Minnick, Tommy Zuko & CJ Emulous", "2026-11-08", "Jacksonville", "FL",
        ["Miles Minnick", "Tommy Zuko", "CJ Emulous"],
        "https://www.cjemulous.com/event-details/new-mainstream-tour-w-miles-minnick-tommy-zuko-26", "CJ Emulous official New Mainstream Tour calendar",
        headliner="Miles Minnick", tz="America/New_York", ticket="https://milesminnick.com/tour",
        notes="Official artist calendar confirms the date and Jacksonville, but no venue. Time is left blank pending local venue/ticket confirmation."
    ),
    "cj-emulous-glo-concert-los-angeles-2026": E(
        "GLO Concert", "2026-11-15", "Los Angeles", "CA", ["CJ Emulous"], "https://www.cjemulous.com/event-details/gloconcert",
        "CJ Emulous official calendar", tz="America/Los_Angeles", lineupExplicit=False,
        status="merged", mergedIntoId="bandsintown:1040378722",
        notes="October 6 review: CJ's source links the same Ticketmaster GLOVEMBER event as November 14 at The Belasco. This old November 15 identity is a redirect only."
    ),
    "cj-emulous-state-youth-conference-cocoa-2026": E(
        "State Youth Conference with CJ Emulous", "2026-11-27", "Cocoa", "FL", ["CJ Emulous"],
        "https://www.cjemulous.com/event-details/state-youth-conference-w-cj-emulous", "CJ Emulous official calendar",
        event_type="conference", tz="America/New_York", end_date="2026-11-29", sessionDates=["2026-11-27", "2026-11-28", "2026-11-29"],
        publishedSessionTimes={"2026-11-27": "19:00", "2026-11-28": "10:00", "2026-11-29": "09:00"},
        notes="One conference record covers all three official CJ Emulous appearances. Main time is blank pending independent local-time confirmation.",
        extra=[
            src("CJ Emulous official calendar — Nov 28 session", "https://www.cjemulous.com/event-details/state-youth-conference-w-cj", "artist_calendar", 100),
            src("CJ Emulous official calendar — Nov 29 session", "https://www.cjemulous.com/event-details/state-youth-conference-w-cj-emulous-2", "artist_calendar", 100),
        ]
    ),
    "cj-emulous-christlike-christmas-berkeley-2026": E(
        "Christlike Christmas — CJ Emulous & Miles Minnick", "2026-12-02", "Berkeley", "CA", ["CJ Emulous", "Miles Minnick"],
        "https://www.cjemulous.com/event-details/christlike-christmas-w-cj-emulous-miles-minnick", "CJ Emulous official calendar",
        tz="America/Los_Angeles", notes="Venue and independently confirmed local time are unpublished."
    ),
    "cj-emulous-christlike-christmas-felton-2026": E(
        "Christlike Christmas — CJ Emulous & Miles Minnick", "2026-12-04", "Felton", "CA", ["CJ Emulous", "Miles Minnick"],
        "https://www.cjemulous.com/event-details/christlike-christmas-w-cj-emulous-miles-minnick-2", "CJ Emulous official calendar",
        tz="America/Los_Angeles", notes="Venue and independently confirmed local time are unpublished."
    ),
    "cj-emulous-rize-az-music-festival-2027": E(
        "Rize AZ Music Festival", "2027-04-17", "Sierra Vista", "AZ", ["CJ Emulous"],
        "https://www.cjemulous.com/event-details/rize-az-music-festival", "CJ Emulous official calendar", event_type="festival",
        tz="America/Phoenix", lineupExplicit=False, notes="Venue, additional lineup and independently confirmed local performance time remain unpublished."
    ),
    "jimmy-rock-worship-wawa-miami-2026": E(
        "Jingle Bell Rock with Jimmy Rock", "2026-12-18", "Miami", "FL", ["JIMMY ROCK", "DJ Zamariyah"],
        "https://www.instagram.com/p/DhB8rfhDQnQ/", "The Worship Wawa postponement announcement",
        venue="Casa de Los de Santa Martha", address="1815 NW North River Dr", event_type="concert", time="19:30", end_time="22:00", postalCode="33125",
        tz="America/New_York", ticket="", ticketAvailability="postponed",
        authority="official_event", status="postponed", previousStartDate="2026-09-18",
        rescheduleReason="Weather", auditVerified="2026-12-17", ticketUrlVerified=False,
        legacyEventPaths=[JIMMY_MIAMI_OLD_PATH, "/event/jimmy-rock-s-rave-and-worship-the-worship-wawa-2026-12-18-miami-17834a/"],
        image=JIMMY_MIAMI_EVENT_IMAGE, image_type="event_artwork", image_override=True,
        imageSource="The Worship Wawa and Legalfiction Olracnaig’s December 18 flyer", detailImageLayout="portrait",
        imageSourceUrl=JIMMY_MIAMI_DECEMBER_POST,
        organizer={"name": "The Worship Wawa", "url": "https://theworshipwawa.com/"},
        publicNotice="The Worship Wawa has postponed the December 18 Miami show to 2027. The new date has not been announced. VIP tickets have been refunded.",
        publicDescription="JIMMY ROCK and DJ Zamariyah were on the original December 18 bill. The organizer will announce a new date in 2027.",
        scheduleNote="The December 18 program has been postponed. The 2027 schedule is pending.",
        notes="Originally scheduled for September 18, 2026, postponed due to weather and rescheduled for December 18. The organizer has since postponed the December show to 2027.",
        extra=[
            src("The Worship Wawa postponement and VIP refunds", "https://www.instagram.com/p/DhB8rfhDQnQ/", "official_organizer", 130),
            src("Previous December program", "https://theworshipwawa.com/jinglebellrock/", "official_event", 112),
            src("Closed December ticket listing", "https://www.eventbrite.com/e/jimmyrocks-jingle-bell-rock-tickets-2006101801491", "venue_ticket", 94),
            src("The Worship Wawa announces free general admission and optional rides", "https://www.instagram.com/p/Dg-GQdtkZMp/", "official_organizer", 130),
            src("Official weather postponement announcement", JIMMY_MIAMI_RESCHEDULE_POST, "official_event", 112),
            src("The Worship Wawa December 18 concert flyer", JIMMY_MIAMI_DECEMBER_POST, "official_event", 112),
            src("The Worship Wawa official event page", "https://www.theworshipwawa.com/jimmyrock-rave-worship", "artist_calendar", 100),
            src("JIMMY ROCK Bandsintown", "https://www.bandsintown.com/e/108769357", "artist_calendar", 74),
        ]
    ),
    "jimmy-rock-rave-worship-centennial-2026": E(
        "JIMMY ROCK — Rave & Worship Denver 2026", "2026-09-25", "Centennial", "CO", ["JIMMY ROCK"],
        "https://www.eventbrite.com/e/jimmy-rock-rave-worship-denver-2026-tickets-1998020581344", "Official Eventbrite listing",
        venue="Encounter Church Denver", address="6825 S Galena St", time="18:00", end_time="22:00", doors="17:30", tz="America/Denver",
        ticket="https://www.eventbrite.com/e/jimmy-rock-rave-worship-denver-2026-tickets-1998020581344", authority="venue_ticket",
        image=JIMMY_DENVER_EVENT_IMAGE, image_type="event_artwork", image_override=True,
        imageSource="Official Eventbrite event artwork",
        imageSourceUrl="https://www.eventbrite.com/e/jimmy-rock-rave-worship-denver-2026-tickets-1998020581344",
        advertised=["JIMMY ROCK", "Ralov", "trtle", "Transform DJs"],
        notes="Eventbrite lists 6:00–10:00 PM with 5:30 PM doors; Bandsintown's 5:30 PM header corresponds to doors.",
        extra=[src("JIMMY ROCK Bandsintown", "https://www.bandsintown.com/e/108778379", "artist_calendar", 74)]
    ),
    "jimmy-rock-rave-worship-dallas-2026": E(
        "JIMMY ROCK — Rave & Worship Dallas", "2026-10-18", "Dallas", "TX", ["JIMMY ROCK"],
        "https://www.eventim.com/event/jimmy-rock-am-fm-22038857/", "Eventim official ticket listing", venue="AM/FM Dallas — Backyard",
        address="1950 Market Center Blvd", time="19:00", doors="18:00", tz="America/Chicago",
        ticket="https://www.eventim.com/event/jimmy-rock-am-fm-22038857/", authority="venue_ticket",
        image=JIMMY_DALLAS_EVENT_IMAGE, image_type="event_artwork", image_override=True,
        imageSource="Official Dallas ticket artwork",
        imageSourceUrl="https://www.eventim.com/event/jimmy-rock-am-fm-22038857/",
        advertised=["JIMMY ROCK", "J. Horton"], ageRestriction="All ages",
        notes="Doors 6:00 PM; show 7:00 PM; all ages. J. Horton is billed. Artists mentioned only in performer biographies are not associated.",
        extra=[src("JIMMY ROCK Bandsintown", "https://www.bandsintown.com/e/108805378", "artist_calendar", 74)]
    ),
}

EXISTING = {
    "cj-emulous-syatp-sierra-vista-2026": ("https://www.cjemulous.com/event-details/syatp-concert-w-cj-emulous", ["CJ Emulous"]),
    "cj-emulous-live-loud-chico-2026": ("https://www.cjemulous.com/event-details/live-loud-w-cj-emulous", ["CJ Emulous"]),
    "cj-emulous-turlock-back-to-school-2026": ("https://www.cjemulous.com/event-details/back-to-school-concert-w-cj-emulous-1", None),
    "cj-emulous-kickback-grand-prairie-2026": ("https://www.instagram.com/p/Deu2JCvs98r/", ["CJ Emulous", "Brandon Trejo"]),
    "miles-cj-zion-ultra-lounge-chandler-2026": ("https://www.cjemulous.com/event-details/zion-ultra-lounge-w-miles-minnick-cj-emulous", ["Miles Minnick", "CJ Emulous"]),
}
TAMPA_CONFLICTS = {
    "https://www.cjemulous.com/event-details/new-mainstream-tour-w-miles-minnick-tommy-zuko-24",
    "https://www.cjemulous.com/event-details/new-mainstream-tour-w-miles-minnick-tommy-zuko-25",
}


def urls(e):
    out = {str(e.get("officialUrl") or ""), str(e.get("ticketUrl") or "")}
    out |= {str(s.get("url") or "") for s in e.get("sources") or [] if isinstance(s, dict)}
    return {u for u in out if u}


def find(rows, event_id, wanted):
    for r in rows:
        if str(r.get("id") or "").removeprefix("manual:") == event_id: return r
    wu = urls(wanted)
    for r in rows:
        if wu & urls(r): return r
    for r in rows:
        if r.get("startDate") == wanted.get("startDate") and norm(r.get("city")) == norm(wanted.get("city")):
            a, b = norm(r.get("title")), norm(wanted.get("title"))
            if a == b or (a and b and (a in b or b in a)): return r
    return None


def merge(row, wanted):
    keep = {k: row.get(k) for k in ("id", "ticketUrl", "officialUrl") if row.get(k)}
    old_image = row.get("image") if row.get("image") and "event-fallback" not in str(row.get("image")) else ""
    row.update(wanted); row.update(keep)
    if old_image and not wanted.get("imageOverride") and not wanted.get("image"): row["image"] = old_image


def collapse_cocoa(rows):
    session_urls = {
        "https://www.cjemulous.com/event-details/state-youth-conference-w-cj-emulous",
        "https://www.cjemulous.com/event-details/state-youth-conference-w-cj",
        "https://www.cjemulous.com/event-details/state-youth-conference-w-cj-emulous-2",
    }
    rows[:] = [r for r in rows if not (
        r.get("startDate") in {"2026-11-27", "2026-11-28", "2026-11-29"} and norm(r.get("city")) == "cocoa" and
        ("state youth conference" in norm(r.get("title")) or bool(urls(r) & session_urls))
    )]


def patch_rows(path, manual):
    rows = load(path)
    for r in rows:
        base = str(r.get("id") or "").removeprefix("manual:")
        if base in EXISTING:
            url, artists = EXISTING[base]
            if artists:
                r["artists"] = artists
                r["headliner"] = artists[0]
            r["auditVerified"] = AUDIT
            sources = r.setdefault("sources", [])
            if not any(s.get("url") == url for s in sources if isinstance(s, dict)):
                sources.append(src("CJ Emulous official calendar", url, "artist_calendar", 100))
    collapse_cocoa(rows)
    for event_id, wanted in UPSERTS.items():
        row = find(rows, event_id, wanted)
        if row is None:
            value = dict(wanted); value["id"] = event_id if manual else "manual:" + event_id; rows.append(value)
        else:
            merge(row, wanted)
            if event_id in FORCE_OFFICIAL_URL_IDS:
                row["officialUrl"] = wanted["officialUrl"]
    save(path, rows)


def patch_artist():
    p = ROOT / "config" / "artists.json"; rows = load(p)
    found = [a for a in rows if norm(a.get("name")) == "jimmy rock"]
    if not found:
        a = {"name": "JIMMY ROCK", "aliases": ["JIMMY ROCK", "Jimmy Rock"], "enabled": True, "ticketmasterEnabled": False,
             "category": "core", "monitoringPriority": 2, "topStreamingPriority": False, "socialSearchEnabled": True,
             "activeStatus": "active_or_unknown", "textMatchEnabled": True, "rosterOrder": len(rows) + 1}
        rows.append(a)
    else: a = found[0]
    a.update({"website": "https://www.instagram.com/jimmyrock/", "websiteRegistryVerified": True,
              "instagramProfile": "https://www.instagram.com/jimmyrock/",
              "spotifyProfile": "https://open.spotify.com/artist/6YN7TGi4ZlsAy38fZVPvkN",
              "youtubeProfile": "https://www.youtube.com/channel/UCCLbaoGsC-0wnAvr0Q3OMdg",
              "bandsintownProfile": "https://www.bandsintown.com/a/7118692-jimmy-rock",
              "imageUrl": "assets/artists/jimmy-rock-instagram-profile.jpg", "imagePosition": "50% 25%", "preferArtistImage": True,
              "officialImageSource": "https://www.instagram.com/jimmyrock/"})
    save(p, rows)


def patch_labels():
    p = ROOT / "app.js"; text = p.read_text(encoding="utf-8")
    if "function eventTypeLabel(event)" not in text:
        anchor = "function eventCard(event) {"
        helper = 'function eventTypeLabel(event) {\n  const v=String(event?.eventType||"concert").toLowerCase();\n  return ({festival:"Festival",retreat:"Retreat",conference:"Conference",church:"Church appearance",party_bus:"Party-bus event",appearance:"Appearance",concert:"Concert"})[v]||"Event";\n}\n'
        if anchor not in text: raise SystemExit("eventCard anchor missing")
        text = text.replace(anchor, helper + anchor, 1)
    text = text.replace('event.eventType === "festival" ? "Festival" : "Concert"', 'eventTypeLabel(event)')
    p.write_text(text, encoding="utf-8")


def verify():
    events = load(ROOT / "events.json"); artists = load(ROOT / "config" / "artists.json")
    for event_id, wanted in UPSERTS.items():
        # Prefer the durable event ID when it exists. A newer canonical record
        # may legitimately retain the same supporting source URL while the old
        # ID is kept as a redirect, which is not a duplicate of that ID.
        exact_matches = [
            r for r in events
            if str(r.get("id") or "").removeprefix("manual:") == event_id
        ]
        matches = exact_matches or [
            r for r in events
            if bool(urls(r) & urls(wanted))
            or (
                r.get("startDate") == wanted.get("startDate")
                and norm(r.get("city")) == norm(wanted.get("city"))
                and norm(r.get("title")) == norm(wanted.get("title"))
            )
        ]
        if len(matches) != 1: raise SystemExit(f"Expected one {event_id}; found {len(matches)}")
    if len([a for a in artists if norm(a.get("name")) == "jimmy rock"]) != 1: raise SystemExit("JIMMY ROCK profile missing/duplicated")
    if any(TAMPA_CONFLICTS & urls(r) for r in events): raise SystemExit("Unresolved CJ Tampa/Flavor conflict was published")
    # This district's name is not necessarily the conference municipality.
    # Accept its original seed before enrichment and the guarded reviewed city
    # afterward; never match an unrelated conference by dates alone.
    from apply_verified_show_information import enrich
    conference_id = "cj-emulous-state-youth-conference-cocoa-2026"
    seed = dict(UPSERTS[conference_id], id="manual:" + conference_id)
    registry_path = ROOT / "config" / "verified-show-information.json"
    reviewed = load(registry_path).get("events", []) if registry_path.exists() else []
    accepted_cities = {norm(seed['city']), norm(enrich(seed, reviewed)['city'])}
    cocoa = [r for r in events if str(r.get('id') or '').removeprefix('manual:') == conference_id
             and r.get("startDate") == "2026-11-27" and r.get("endDate") == "2026-11-29"
             and norm(r.get("city")) in accepted_cities]
    if len(cocoa) != 1: raise SystemExit("Cocoa conference must be one 11/27–11/29 record")
    if any(norm(a.get("name")) == "madison ryann ward" and a.get("enabled") is not False for a in artists): raise SystemExit("Madison Ryann Ward exclusion regressed")


def apply_requested_repairs():
    patch_artist()
    patch_rows(ROOT / "config" / "manual-events.json", True)
    patch_rows(ROOT / "supplemental-events.json", False)
    patch_rows(ROOT / "events.json", False)
    patch_labels()
    verify()


if __name__ == "__main__": apply_requested_repairs()
