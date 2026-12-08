#!/usr/bin/env python3
"""Apply durable, manually verified event fixes before every production build."""

from __future__ import annotations

import argparse
import json
from copy import deepcopy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

PARRIS_EVENT = {
    "id": "manual:parris-chariz-dallas-2026-10-11",
    "title": "Parris Chariz — THE WORLD IS WATCHING LIVE",
    "startDate": "2026-10-11",
    "startTime": "20:30",
    "timezone": "America/Chicago",
    "venue": "AM/FM - Lounge",
    "address": "1950 Market Center Blvd",
    "city": "Dallas",
    "state": "TX",
    "country": "US",
    "artists": ["Parris Chariz", "Toschii", "Eli Montanna", "JWoodz", "Epho", "Starringo"],
    "notes": "October 8, 2026: site owner relayed Epho’s direct confirmation that he will perform with Parris Chariz on October 11 in Dallas. Add Epho to the existing support lineup and his artist schedule; preserve reviewed event date, time, venue, artwork, source, and identity. October 9, 2026: site owner confirmed Starringo was added to the October 11 Parris Chariz concert; add him to the existing lineup and his artist schedule.",
    "headliner": "Parris Chariz",
    "eventType": "concert",
    "status": "scheduled",
    "ticketUrl": "https://www.eventim.us/event/parris-chariz/699959",
    "officialUrl": "https://www.eventim.us/event/parris-chariz/699959",
    "image": "assets/artists/parris-chariz.webp",
    "imageType": "artist",
    "imagePosition": "center",
    "price": "",
    "sourceName": "Spune / Eventim official listing",
    "authority": "official_event",
    "confidence": "high",
    "lineupExplicit": True,
    "sources": [
        {"name": "Eventim official ticket listing", "url": "https://www.eventim.us/event/parris-chariz/699959", "type": "manual_verified", "authority": "venue_ticket", "priority": 112},
        {"name": "Spune official show calendar", "url": "https://spune.com/shows/", "type": "manual_verified", "authority": "official_event", "priority": 100},
    ],
}

KADEN_IMAGE = "https://images.sk-static.com/images/media/profile_images/artists/10314485/large_avatar"
KADEN_TOUR_URL = "https://kadenjordan.com/pages/tour"
KADEN_SONGKICK_URL = "https://www.songkick.com/artists/10314485-kaden-jordan"
KADEN_SHOWS = [
    ("2026-09-23", "Church in the Son", "Orlando", "FL"),
    ("2026-11-13", "The Gathering Place", "Orlando", "FL"),
    ("2026-12-11", "NEXT CHURCH", "Ocala", "FL"),
]

REVIVAL_NIGHT_URL = "https://www.eventbrite.com/e/revival-night-tickets-1990009565179"
REVIVAL_NIGHT_ARTISTS = [
    "Issac Mansfield",
    "Vennisay",
    "Kaden Jordan",
    "Scarlito Jr.",
    "J Reborn",
    "Dre Skywalker",
    "Gabriel Katon",
]
REVIVAL_NIGHT_BILL = [
    "Issac Mansfield", "Vennisay", "Kaden Jordan", "John Gar", "Scarlito Jr.",
    "G Musik", "J Reborn", "Tyler Eraee", "George Jones", "Jaiden Gray",
    "Dre Skywalker", "Jahzzy Gonzalez", "Gabriel Katon",
]
REVIVAL_NIGHT_POST = "https://www.instagram.com/trinitycollegefl/p/DdSWs7IFCmK/"
REVIVAL_NIGHT_EVENT = {
    "id": "manual:revival-night-trinity-2026",
    "title": "Revival Night",
    "startDate": "2026-10-23",
    "startTime": "19:15",
    "startDateTime": "2026-10-23T19:15:00-04:00",
    "endTime": "23:15",
    "doorsTime": "18:30",
    "performanceTime": "19:15",
    "timezone": "America/New_York",
    "venue": "Trinity College of Florida",
    "address": "2430 Welbilt Boulevard",
    "postalCode": "34655",
    "city": "Trinity",
    "state": "FL",
    "country": "US",
    "artists": REVIVAL_NIGHT_ARTISTS,
    "headliner": "Issac Mansfield",
    "headliners": ["Issac Mansfield", "Vennisay", "Kaden Jordan"],
    "supportActs": REVIVAL_NIGHT_BILL[3:],
    "eventType": "concert",
    "status": "scheduled",
    "ticketUrl": REVIVAL_NIGHT_URL,
    "officialUrl": REVIVAL_NIGHT_URL,
    "image": "assets/events/revival-night-trinity-2026-oct13-portrait.jpg",
    "imageType": "event_artwork",
    "imagePosition": "center",
    "imageOverride": True,
    "price": "Donation / pay what you want",
    "admissionNotes": "General admission with no reserved seating; no refunds.",
    "sourceName": "Trinity College of Florida official Eventbrite listing",
    "authority": "venue_ticket",
    "confidence": "high",
    "lineupExplicit": True,
    "advertisedBilling": REVIVAL_NIGHT_BILL,
    "officialBill": REVIVAL_NIGHT_BILL,
    "organizer": "Trinity College of Florida",
    "imageSource": "Trinity College of Florida official October 12 Revival Night portrait flyer",
    "imageSourceUrl": "https://www.instagram.com/trinitycollegefl/p/DeajDkwlPuM/",
    "auditVerified": "2026-10-03",
    "firstSeen": "2026-09-15T10:53:04Z",
    "lastVerified": "2026-10-03T18:10:13Z",
    "notes": "Organizer's collaborative Instagram full-bill poster and edited caption checked October 3 confirm 6:30 PM doors and 7:15 PM concert start. Display the concert start, consistent with owner policy. Use the full-bill poster; its second carousel slide retains an outdated 6 PM doors label. Preserve all thirteen named performers as billing, with seven existing curated artist associations. Vendors are not performers. Poster misspells George Jones as Geroge Jones; organizer tags his official @realgeorgejones account. Admission is donation/pay what you want.",
    "sources": [
        {
            "name": "Trinity College official updated lineup and concert-start announcement",
            "url": REVIVAL_NIGHT_POST,
            "type": "manual_verified",
            "authority": "organizer",
            "priority": 115,
        },
        {
            "name": "Trinity College of Florida official Eventbrite listing",
            "url": REVIVAL_NIGHT_URL,
            "type": "eventbrite",
            "authority": "venue_ticket",
            "priority": 112,
        }
    ],
}

KB_DIAMONDBACK_EVENT_ID = "kb-skema-boy-diamondback-belleville-2026"
KB_DIAMONDBACK_VENUE_URL = "https://www.diamondbackmusichall.com/tm-event/kb/"
KB_DIAMONDBACK_TICKET_URL = (
    "https://www.ticketweb.com/event/kb-diamondback-music-hall-tickets/14328014"
)
KB_DIAMONDBACK_BANDSINTOWN_URL = "https://www.bandsintown.com/e/108921018"
KB_DIAMONDBACK_SCHEDULE_URL = "https://www.instagram.com/p/DghuCafByV-/"
KB_DIAMONDBACK_IMAGE = "assets/events/kb-diamondback-2026-12-04.jpg"
KB_DIAMONDBACK_EVENT = {
    "id": f"manual:{KB_DIAMONDBACK_EVENT_ID}",
    "title": "KB at Diamondback Music Hall — with Skema Boy",
    "startDate": "2026-12-04",
    "startTime": "19:30",
    "doorsTime": "19:00",
    "timezone": "America/Detroit",
    "venue": "Diamondback Music Hall",
    "address": "49345 S Interstate 94 Service Dr",
    "postalCode": "48111",
    "city": "Belleville",
    "state": "MI",
    "country": "US",
    "artists": ["KB", "Skema Boy"],
    "headliner": "KB",
    "supportActs": ["Skema Boy"],
    "eventType": "concert",
    "status": "cancelled",
    "ticketAvailability": "cancelled",
    "ticketUrl": KB_DIAMONDBACK_TICKET_URL,
    "officialUrl": KB_DIAMONDBACK_VENUE_URL,
    "image": KB_DIAMONDBACK_IMAGE,
    "imageType": "event_artwork",
    "imagePosition": "center",
    "imageOverride": True,
    "price": "$40.63–$53.50",
    "ageRestriction": "All ages",
    "sourceName": "Diamondback Music Hall official event",
    "authority": "official_event",
    "confidence": "high",
    "lineupExplicit": True,
    "advertisedBilling": ["KB", "Skema Boy"],
    "organizer": "Pinnacle Events Group and Diamondback Music Hall",
    "imageSource": "Diamondback Music Hall official December 4 KB and Skema Boy poster selected by owner",
    "imageSourceUrl": "https://www.instagram.com/p/DdZMBh1q2hV/",
    "auditVerified": "2026-12-08",
    "firstSeen": "2026-09-17T20:52:42Z",
    "lastVerified": "2026-12-08T14:36:02Z",
    "notes": "Kingdom Circuit's editor reported the December 4 cancellation on December 8, 2026.",
    "publicDescription": "KB was billed to headline at Diamondback Music Hall in Belleville, Michigan, with Skema Boy opening.",
    "publicNotice": "This concert was canceled. It is excluded from the 2026 show counts for KB and Skema Boy.",
    "sources": [
        {
            "name": "Diamondback Music Hall official event",
            "url": KB_DIAMONDBACK_VENUE_URL,
            "type": "manual_verified",
            "authority": "official_event",
            "priority": 112,
        },
        {
            "name": "TicketWeb official ticket listing",
            "url": KB_DIAMONDBACK_TICKET_URL,
            "type": "manual_verified",
            "authority": "venue_ticket",
            "priority": 108,
        },
        {
            "name": "Skema Boy official Bandsintown event",
            "url": KB_DIAMONDBACK_BANDSINTOWN_URL,
            "type": "bandsintown",
            "authority": "artist_calendar",
            "priority": 100,
        },
        {
            "name": "Venue’s same-night scheduling notice",
            "url": KB_DIAMONDBACK_SCHEDULE_URL,
            "type": "manual_verified",
            "authority": "official_venue",
            "priority": 118,
        },
    ],
}

ASAP_PREACH_REVIVAL_EVENT_ID = "revival-nights-asap-preach-hilliard-2026"
ASAP_PREACH_REVIVAL_URL = (
    "https://www.eventbrite.com/e/revival-nights-tickets-2000057247066"
)
ASAP_PREACH_REVIVAL_IMAGE = (
    "assets/events/asap-preach-revival-nights-2026-11-21-portrait.jpg"
)
ASAP_PREACH_REVIVAL_EVENT = {
    "id": f"manual:{ASAP_PREACH_REVIVAL_EVENT_ID}",
    "title": "Revival Nights — ASAP Preach & Dray Day Ministries",
    "startDate": "2026-11-21",
    "endDate": "2026-11-21",
    "startTime": "18:00",
    "endTime": "22:00",
    "timezone": "America/New_York",
    "venue": "Franklin County Fairgrounds — Edwards Building",
    "address": "5035 Northwest Parkway",
    "postalCode": "43026",
    "city": "Hilliard",
    "state": "OH",
    "country": "US",
    # Dray Day Ministries is preserved in the advertised billing and title,
    # but is not linked as an artist until a verified roster profile exists.
    "artists": ["ASAP Preach"],
    "headliner": "ASAP Preach",
    "supportActs": ["Dray Day Ministries"],
    "eventType": "concert",
    "status": "scheduled",
    "ticketUrl": ASAP_PREACH_REVIVAL_URL,
    "officialUrl": ASAP_PREACH_REVIVAL_URL,
    "image": ASAP_PREACH_REVIVAL_IMAGE,
    "imageType": "event_artwork",
    "detailImageLayout": "landscape",
    "imagePosition": "center",
    "imageOverride": True,
    "price": "Free",
    "ageRestriction": "All ages",
    "sourceName": "Revival Ignited Ministries official Eventbrite listing",
    "authority": "venue_ticket",
    "confidence": "high",
    "lineupExplicit": True,
    "advertisedBilling": ["ASAP Preach", "Dray Day Ministries"],
    "organizer": "Revival Ignited Ministries",
    "imageSource": "Revival Nights official Eventbrite artwork",
    "imageSourceUrl": ASAP_PREACH_REVIVAL_URL,
    "auditVerified": "2026-09-22",
    "firstSeen": "2026-09-22T22:10:30Z",
    "lastVerified": "2026-09-22T22:10:30Z",
    "notes": (
        "Free, all-ages revival event with music by ASAP Preach and Dray Day "
        "Ministries, testimonies by Janessa Stewart and Brett Wilder, free "
        "parking, and water baptisms available on site."
    ),
    "sources": [
        {
            "name": "Revival Ignited Ministries official Eventbrite listing",
            "url": ASAP_PREACH_REVIVAL_URL,
            "type": "eventbrite",
            "authority": "venue_ticket",
            "priority": 112,
        },
        {
            "name": "Revival Ignited Ministries official site",
            "url": "https://revivalignited.net/",
            "type": "manual_verified",
            "authority": "official_event",
            "priority": 100,
        },
        {
            "name": "Franklin County Fairgrounds official venue page",
            "url": "https://www.fcfair.org/fairgrounds",
            "type": "manual_verified",
            "authority": "official_venue",
            "priority": 95,
        },
    ],
}

# These verified 808 BEEZY dates were already present in the calendar before
# the September 21 source refresh. Keep their original catalog age so a source
# re-merge cannot incorrectly place them on the seven-day New Shows page.
KNOWN_808_BEEZY_FIRST_SEEN = "2026-09-12T14:30:41Z"
KNOWN_808_BEEZY_EVENT_IDS = {
    "manual:808-beezy-bandsintown-108908768",
    "manual:808-beezy-bandsintown-108932270",
    "manual:808-beezy-bandsintown-108932291",
    "manual:808-beezy-bandsintown-108932311",
    "manual:808-beezy-bandsintown-108932382",
    "manual:808-beezy-bandsintown-108932436",
    "manual:808-beezy-bandsintown-108932664",
    "manual:808-beezy-bandsintown-108932672",
    "manual:808-beezy-bandsintown-108932686",
    "manual:808-beezy-bandsintown-108932700",
}

VERIFIED_EVENT_IMAGES = {
    "mayia-boxyard-saturdaze-2026": "assets/events/mayia-boxyard-2026-10-10.png",
    "mayia-nc-state-fair-2026": "assets/artists/mayia-restored-show-photo.webp",
    "mission-friends-sacramento-2026": "assets/events/mission-sacramento-2026-10-17.jpg",
    "alex-zurdo-zona-zero-san-juan-2026": "assets/events/alex-zurdo-zona-zero-instagram-oct10.jpg",
    "miles-cj-zion-ultra-lounge-chandler-2026": "assets/events/miles-minnick-chandler-2026-12-05.jpg",
}


PASSION_FEST_EVENT = {
    "id": "manual:passion-fest-ii-2026-charlotte",
    "title": "Passion Fest II",
    "startDate": "2026-10-11",
    "endDate": "2026-10-11",
    "startTime": "17:00",
    "timezone": "America/New_York",
    "startDateTime": "2026-10-11T17:00:00-04:00",
    "venue": "Event Masterz",
    "address": "316 Remount Rd",
    "postalCode": "28203",
    "city": "Charlotte",
    "state": "NC",
    "country": "US",
    "artists": ["Queen Lee", "BigBreeze", "Mission", "Lyric The Geenyus", "Bo Fisher"],
    "advertisedBilling": ["Queen Lee", "Big Breeze", "XEEM", "Mission", "Princess Tayy SGL", "Altar Ego", "BRUH", "KAPPAA!", "Lyric The Geenyus", "SOC Driz", "Big Lek", "Lauryn Nicole", "Mr Griffin", "Zoe Junior", "DJ Byrd"],
    "officialBill": ["Queen Lee", "Big Breeze", "XEEM", "Mission", "Princess Tayy SGL", "Altar Ego", "BRUH", "KAPPAA!", "Lyric The Geenyus", "SOC Driz", "Big Lek", "Lauryn Nicole", "Mr Griffin", "Zoe Junior", "DJ Byrd"],
    "headliner": "",
    "eventType": "festival",
    "status": "scheduled",
    "lineupExplicit": True,
    "officialUrl": "https://givebutter.com/passionfest2",
    "ticketUrl": "https://givebutter.com/passionfest2",
    "image": "assets/events/passion-fest-ii-charlotte-2026-10-11.jpg",
    "imageType": "event_artwork",
    "imageOverride": True,
    "imagePosition": "center",
    "detailImageLayout": "landscape",
    "imageSource": "Passion Fest official Givebutter event flyer",
    "imageSourceUrl": "https://givebutter.s3.amazonaws.com/media/66EVLgGnfueAfTP34WJm8ePqTwFxXIjEUam2gay7.jpg",
    "organizer": "Passion Fest",
    "publicDescription": "Passion Fest II brings Christian rap to Charlotte with Queen Lee, Big Breeze, XEEM, Mission, Princess Tayy SGL, Altar Ego, BRUH, KAPPAA!, Lyric The Geenyus, SOC Driz, Big Lek, Lauryn Nicole, Mr Griffin, Zoe Junior, and DJ Byrd.",
    "sourceName": "Passion Fest official event page and flyer",
    "authority": "official_event",
    "confidence": "high",
    "firstSeen": "2026-09-29T15:14:40Z",
    "lastVerified": "2026-09-29T15:14:40Z",
    "notes": "October 8 owner-provided lineup flyer confirms Queen Lee, Big Breeze, XEEM, Mission, Princess Tayy SGL, Altar Ego, BRUH, KAPPAA!, Lyric The Geenyus, SOC Driz, Big Lek, Lauryn Nicole, Mr Griffin, and Zoe Junior. The organizer separately confirms DJ Byrd in its October 7 Instagram announcement. Bill all 15 acts, including those without curated profiles. Big Breeze links to the existing BigBreeze profile through its verified alias; do not create a second identity for Markel. The owner confirms Bo Fisher performs under Altar Ego; retain Bo Fisher as a curated schedule association rather than a separate solo billing. Mission and Lyric The Geenyus are already curated and gain schedule associations. The earlier Bo Fisher promotional caption alone was not explicit performance confirmation. Do not infer extra Altar Ego members on this particular date or make the group a global alias for Bo. Preserve the October 11 date, 5 PM start confirmed again in the organizer October 8 post, venue, original artwork, canonical page, and earliest discovery timestamp.",
    "sources": [
        {"name": "Passion Fest official event page and flyer", "url": "https://givebutter.com/passionfest2", "type": "manual_verified", "authority": "official_event", "priority": 112},
        {"name": "Passion Fest official website", "url": "https://passionfest.org/", "type": "official_event", "authority": "official_event", "priority": 112},
    ],
}


def kaden_event(date: str, venue: str, city: str, state: str) -> dict:
    slug = f"{date}-{city.lower().replace(' ', '-')}"
    event = {
        "id": f"manual:kaden-jordan-{slug}",
        "title": "Kaden Jordan Live",
        "startDate": date,
        "startTime": "",
        "timezone": "America/New_York",
        "venue": venue,
        "address": "",
        "city": city,
        "state": state,
        "country": "US",
        "artists": ["Kaden Jordan"],
        "headliner": "Kaden Jordan",
        "eventType": "concert",
        "status": "scheduled",
        "ticketUrl": KADEN_SONGKICK_URL,
        "officialUrl": KADEN_TOUR_URL,
        "image": KADEN_IMAGE,
        "imageType": "artist",
        "imagePosition": "center",
        "price": "",
        "sourceName": "Kaden Jordan official tour page / Songkick",
        "authority": "artist_calendar",
        "confidence": "high",
        "lineupExplicit": True,
        "sources": [
            {"name": "Kaden Jordan official TOUR page", "url": KADEN_TOUR_URL, "type": "manual_verified", "authority": "artist_calendar", "priority": 100},
            {"name": "Songkick calendar linked by Kaden Jordan official site", "url": KADEN_SONGKICK_URL, "type": "manual_verified", "authority": "artist_calendar", "priority": 90},
        ],
    }
    if date == "2026-11-13" and city == "Orlando":
        event.update({
            "title": "The Renovation Project",
            "legacyEventPaths": [
                "/event/kaden-jordan-live-2026-11-13-orlando-8aaa06/",
                "/event/kaden-jordan-the-babytooth-experience-2026-11-13-orlando-8aaa06/",
            ],
            "artists": ["Kaden Jordan", "Christopher Syncere"],
            "advertisedBilling": ["Christopher Syncere", "Kaden Jordan", "2RU", "JAYSOTO", "MEMO"],
            "officialBill": ["Christopher Syncere", "Kaden Jordan", "2RU", "JAYSOTO", "MEMO"],
            "supportActs": ["2RU", "JAYSOTO", "MEMO"],
            "headliner": "",
            "endDate": "2026-11-13",
            "startTime": "19:00",
            "endTime": "22:00",
            "doorsTime": "18:30",
            "startDateTime": "2026-11-13T19:00:00-05:00",
            "endDateTime": "2026-11-13T22:00:00-05:00",
            "address": "8287 Curry Ford Rd",
            "postalCode": "32822",
            "ticketUrl": "https://www.eventbrite.com/e/the-renovation-project-tickets-2002811792987",
            "officialUrl": "https://www.eventbrite.com/e/the-renovation-project-tickets-2002811792987",
            "image": "assets/events/renovation-project-orlando-2026-11-13.jpg",
            "imageType": "event_artwork",
            "imageOverride": True,
            "imageSource": "Official Renovation Project announcement shared by the organizer",
            "imageSourceUrl": "https://www.instagram.com/p/Dec2kX2us26/",
            "detailImageLayout": "portrait",
            "organizer": "Renovation Records",
            "musicConfirmed": True,
            "sourceName": "Renovation Records official Eventbrite listing and announcement",
            "authority": "official_event",
            "firstSeen": "2026-09-12T14:26:19Z",
            "auditVerified": "2026-10-13",
            "publicDescription": "The Renovation Project brings Christopher Syncere, Kaden Jordan, 2RU, JAYSOTO and MEMO to The Gathering Place in Orlando. Doors open at 6:30 PM; the live concert runs from 7 to 10 PM Eastern. See the official ticket page for current ticket options and fees.",
            "notes": "October 13: owner-shared organizer Instagram announcement Dec2kX2us26 and the linked official Eventbrite event confirm The Renovation Project title, five billed acts, November 13, 2026, 6:30 PM doors, 7 PM show, and 8287 Curry Ford Rd, Orlando FL32822. Eventbrite confirms 10 PM end and -05:00 local offset. This is the existing Kaden Jordan/Christopher Syncere show at the same date/address, previously called The Babytooth Experience; update it without adding a duplicate. Preserve stable ID, both older page redirects and September 12 first discovery from event history. Flyer advertises $10; Eventbrite currently offers $7–$10.65 options, so do not assert a single all-in ticket price. Use exact original 1706x2133 portrait flyer. Instagram tags alone do not add further performers beyond the five printed acts. Only the two existing curated artists receive profile links.",
        })
        event["sources"].append({
            "name": "Renovation Records official Eventbrite event",
            "url": event["officialUrl"], "type": "official_event",
            "authority": "official_event", "priority": 120,
        })
        event["sources"].append({
            "name": "Official organizer announcement and full-lineup flyer",
            "url": event["imageSourceUrl"], "type": "official_event",
            "authority": "official_event", "priority": 120,
        })
    return event


def norm(value: object) -> str:
    return str(value or "").strip().casefold()


def load(path: Path) -> list[dict]:
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, list):
        raise SystemExit(f"Expected JSON array: {path}")
    return data


def write(path: Path, data: list[dict]) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def is_parris_duplicate(event: dict) -> bool:
    date = str(event.get("startDate") or "")[:10]
    if date not in {"2026-10-11", "2026-10-12"} or norm(event.get("city")) != "dallas":
        return False
    names = {norm(name) for name in event.get("artists", [])}
    parris = "parris chariz" in names or norm(event.get("headliner")) == "parris chariz" or "parris chariz" in norm(event.get("title"))
    return parris and (norm(event.get("address")) == "1950 market center blvd" or "world is watching" in norm(event.get("title")) or event.get("id") == "bandsintown:108802282")


def is_same_kaden_show(event: dict, date: str, city: str) -> bool:
    if str(event.get("startDate") or "")[:10] != date or norm(event.get("city")) != norm(city):
        return False
    names = {norm(name) for name in event.get("artists", [])}
    return "kaden jordan" in names or norm(event.get("headliner")) == "kaden jordan"


def is_revival_night_duplicate(event: dict) -> bool:
    if str(event.get("startDate") or "")[:10] != REVIVAL_NIGHT_EVENT["startDate"]:
        return False
    event_id = norm(event.get("id"))
    links = " ".join(
        str(value or "")
        for value in (event.get("officialUrl"), event.get("ticketUrl"))
    ).casefold()
    if (
        event_id in {
            "manual:revival-night-trinity-2026",
            "revival-night-trinity-2026",
            "manual:kaden-jordan-2026-10-23-new-port-richey",
            "kaden-jordan-babytooth-new-port-richey-2026",
            "bandsintown:108906647",
        }
        or "1990009565179" in links
        or "108906647" in links
    ):
        return True
    names = {norm(name) for name in event.get("artists", [])}
    relevant_artist = bool({"issac mansfield", "isaac mansfield", "kaden jordan"} & names)
    relevant_artist = relevant_artist or norm(event.get("headliner")) in {
        "issac mansfield",
        "isaac mansfield",
        "kaden jordan",
    }
    return (
        relevant_artist
        and "trinity college" in norm(event.get("venue"))
        and norm(event.get("city")) in {"trinity", "new port richey"}
    )


def is_kb_diamondback_duplicate(event: dict) -> bool:
    event_id = norm(event.get("id"))
    links = " ".join(
        str(value or "")
        for value in (event.get("officialUrl"), event.get("ticketUrl"))
    ).casefold()
    if (
        event_id in {
            KB_DIAMONDBACK_EVENT_ID,
            f"manual:{KB_DIAMONDBACK_EVENT_ID}",
            "bandsintown:108921018",
        }
        or "14328014" in links
        or "108921018" in links
        or "diamondbackmusichall.com/tm-event/kb" in links
    ):
        return True
    if str(event.get("startDate") or "")[:10] != KB_DIAMONDBACK_EVENT["startDate"]:
        return False
    names = {norm(name) for name in event.get("artists", [])}
    relevant_artist = bool({"kb", "skema boy"} & names)
    relevant_artist = relevant_artist or norm(event.get("headliner")) in {"kb", "skema boy"}
    return relevant_artist and "diamondback" in norm(event.get("venue"))


def is_asap_preach_revival_duplicate(event: dict) -> bool:
    event_id = norm(event.get("id"))
    links = " ".join(
        str(value or "")
        for value in (event.get("officialUrl"), event.get("ticketUrl"))
    ).casefold()
    if (
        event_id in {
            ASAP_PREACH_REVIVAL_EVENT_ID,
            f"manual:{ASAP_PREACH_REVIVAL_EVENT_ID}",
        }
        or "2000057247066" in links
    ):
        return True
    if str(event.get("startDate") or "")[:10] != ASAP_PREACH_REVIVAL_EVENT["startDate"]:
        return False
    names = {norm(name) for name in event.get("artists", [])}
    relevant_artist = "asap preach" in names
    relevant_artist = relevant_artist or norm(event.get("headliner")) == "asap preach"
    return (
        relevant_artist
        and norm(event.get("city")) == "hilliard"
        and "franklin county fairgrounds" in norm(event.get("venue"))
    )


def is_passion_fest_duplicate(event: dict) -> bool:
    if str(event.get("id", "")).removeprefix("manual:") == "passion-fest-ii-2026-charlotte":
        return True
    return (
        event.get("startDate") == "2026-10-11"
        and norm(event.get("city")) == "charlotte"
        and any(
            str(event.get(field, "")).split("?")[0].rstrip("/") in {
                "https://givebutter.com/passionfest2",
                "https://passionfest.org",
                "https://www.eventbrite.com/e/christian-rap-festival-tickets-1999006359834",
            }
            for field in ("officialUrl", "ticketUrl")
        )
    )


def preserve_passion_fest(events: list[dict], supplemental: list[dict]) -> None:
    # Restore the verified billing after a refresh normalizes manual events.
    # Keep later cancellation/postponement evidence authoritative.
    existing = [row for row in events + supplemental if is_passion_fest_duplicate(row)]
    if any(row.get("status") in {"cancelled", "canceled", "postponed"} for row in existing):
        return
    events[:] = [row for row in events if not is_passion_fest_duplicate(row)]
    supplemental[:] = [row for row in supplemental if not is_passion_fest_duplicate(row)]
    events.append(deepcopy(PASSION_FEST_EVENT))


def sort_events(events: list[dict]) -> None:
    events.sort(key=lambda item: (str(item.get("startDate") or "9999-99-99"), str(item.get("startTime") or ""), str(item.get("title") or "")))


def required_event_image_ids(cutoff: str | None = None) -> set[str]:
    """Require current shows, while allowing completed shows to be archived."""
    from apply_sep11_catalog_audit import NEW_EVENTS
    from prune_past_events import is_past_event, today_cutoff

    cutoff = cutoff or today_cutoff()
    seeds = dict(NEW_EVENTS)
    return {event_id for event_id in VERIFIED_EVENT_IMAGES
            if not is_past_event(seeds.get(event_id, {}), cutoff)}


def apply_verified_event_images(events: list[dict], supplemental: list[dict]) -> None:
    found: set[str] = set()
    for collection in (events, supplemental):
        for event in collection:
            event_id = str(event.get("id") or "")
            image = VERIFIED_EVENT_IMAGES.get(event_id)
            if not image:
                continue
            event["image"] = image
            event["imageType"] = "event_artwork" if image.startswith("assets/events/") else "artist"
            event["imagePosition"] = "center"
            event["imageOverride"] = True
            found.add(event_id)
    missing = required_event_image_ids() - found
    if missing:
        raise SystemExit(f"Verified Sep 11 image targets are missing: {sorted(missing)}")


def apply_historical_discovery_dates(
    events: list[dict], supplemental: list[dict]
) -> None:
    for collection in (events, supplemental):
        for event in collection:
            if str(event.get("id") or "") in KNOWN_808_BEEZY_EVENT_IDS:
                event["firstSeen"] = KNOWN_808_BEEZY_FIRST_SEEN


def apply(root: Path) -> None:
    root = root.resolve()
    events_path = root / "events.json"
    supplemental_path = root / "supplemental-events.json"
    events = load(events_path)
    supplemental = load(supplemental_path)

    events = [event for event in events if not is_parris_duplicate(event)]
    supplemental = [event for event in supplemental if not is_parris_duplicate(event)]
    for date, _venue, city, _state in KADEN_SHOWS:
        events = [event for event in events if not is_same_kaden_show(event, date, city)]
        supplemental = [event for event in supplemental if not is_same_kaden_show(event, date, city)]
    events = [event for event in events if not is_revival_night_duplicate(event)]
    supplemental = [event for event in supplemental if not is_revival_night_duplicate(event)]
    events = [event for event in events if not is_kb_diamondback_duplicate(event)]
    supplemental = [event for event in supplemental if not is_kb_diamondback_duplicate(event)]
    events = [event for event in events if not is_asap_preach_revival_duplicate(event)]
    supplemental = [event for event in supplemental if not is_asap_preach_revival_duplicate(event)]

    events.append(deepcopy(PARRIS_EVENT))
    events.extend(kaden_event(*show) for show in KADEN_SHOWS)
    events.append(deepcopy(REVIVAL_NIGHT_EVENT))
    events.append(deepcopy(KB_DIAMONDBACK_EVENT))
    events.append(deepcopy(ASAP_PREACH_REVIVAL_EVENT))
    preserve_passion_fest(events, supplemental)
    apply_verified_event_images(events, supplemental)
    apply_historical_discovery_dates(events, supplemental)
    from preserve_reviewed_discoveries import apply as preserve_discoveries
    preserve_discoveries(root, events, supplemental)
    sort_events(events)
    sort_events(supplemental)
    write(events_path, events)
    write(supplemental_path, supplemental)

    combined = events + supplemental
    parris = [event for event in combined if is_parris_duplicate(event)]
    if len(parris) != 1 or parris[0].get("id") != PARRIS_EVENT["id"]:
        raise SystemExit(f"Parris Dallas dedupe failed: {[event.get('id') for event in parris]}")
    if parris[0].get("artists") != PARRIS_EVENT["artists"]:
        raise SystemExit("Parris Dallas verified support lineup is missing")

    for date, venue, city, _state in KADEN_SHOWS:
        matches = [event for event in combined if is_same_kaden_show(event, date, city)]
        if len(matches) != 1 or matches[0].get("venue") != venue:
            raise SystemExit(f"Kaden Jordan show verification failed for {date} {city}: {matches}")

    revival = [event for event in combined if is_revival_night_duplicate(event)]
    if len(revival) != 1 or revival[0].get("id") != REVIVAL_NIGHT_EVENT["id"]:
        raise SystemExit(f"Revival Night dedupe failed: {[event.get('id') for event in revival]}")
    for field in ("artists", "startTime", "endTime", "doorsTime", "venue", "address", "city", "ticketUrl", "image"):
        if revival[0].get(field) != REVIVAL_NIGHT_EVENT[field]:
            raise SystemExit(f"Revival Night verified {field} regressed")

    kb_diamondback = [event for event in combined if is_kb_diamondback_duplicate(event)]
    if len(kb_diamondback) != 1 or kb_diamondback[0].get("id") != KB_DIAMONDBACK_EVENT["id"]:
        raise SystemExit(
            "KB Diamondback dedupe failed: "
            f"{[event.get('id') for event in kb_diamondback]}"
        )
    for field in (
        "artists", "startDate", "startTime", "doorsTime", "venue",
        "address", "city", "ticketUrl", "officialUrl", "image", "imagePosition",
    ):
        if kb_diamondback[0].get(field) != KB_DIAMONDBACK_EVENT[field]:
            raise SystemExit(f"KB Diamondback verified {field} regressed")

    asap_revival = [event for event in combined if is_asap_preach_revival_duplicate(event)]
    if (
        len(asap_revival) != 1
        or asap_revival[0].get("id") != ASAP_PREACH_REVIVAL_EVENT["id"]
    ):
        raise SystemExit(
            "ASAP Preach Revival Nights dedupe failed: "
            f"{[event.get('id') for event in asap_revival]}"
        )
    for field in (
        "artists", "advertisedBilling", "startDate", "startTime", "endTime",
        "venue", "address", "postalCode", "city", "ticketUrl", "officialUrl",
        "image",
    ):
        if asap_revival[0].get(field) != ASAP_PREACH_REVIVAL_EVENT[field]:
            raise SystemExit(f"ASAP Preach Revival Nights verified {field} regressed")

    incorrectly_new_808 = [
        event for event in combined
        if str(event.get("id") or "") in KNOWN_808_BEEZY_EVENT_IDS
        and event.get("firstSeen") != KNOWN_808_BEEZY_FIRST_SEEN
    ]
    if incorrectly_new_808:
        raise SystemExit(
            "Known 808 BEEZY shows were incorrectly marked new: "
            f"{[event.get('id') for event in incorrectly_new_808]}"
        )

    image_targets = [event for event in combined if str(event.get("id") or "") in VERIFIED_EVENT_IMAGES]
    if required_event_image_ids() - {str(event.get("id")) for event in image_targets}:
        raise SystemExit("Verified Sep 11 event-image coverage is incomplete")
    if any("event-fallback.webp" in str(event.get("image") or "") or not event.get("image") for event in image_targets):
        raise SystemExit("A verified Sep 11 event still has generic image artwork")

    # Source-level verified overrides run late in several production workflows.
    # Re-apply Sep 12 phase-2 availability/age facts last so those facts cannot
    # be lost when Parris/Kaden/Deonte durability repairs rewrite event arrays.
    if root == ROOT:
        from apply_sep12_phase2_repairs import apply as apply_phase2, check as check_phase2
        apply_phase2()
        check_phase2()

    print("Verified Parris Chariz Dallas lineup/dedupe, Revival Night, KB at Diamondback, ASAP Preach Revival Nights, known 808 BEEZY discovery dates, four Kaden Jordan tour dates, and Sep 11 event images are pinned.")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", default=".", help="Repository or built-site root")
    args = parser.parse_args()
    apply(Path(args.source).resolve())


if __name__ == "__main__":
    main()
