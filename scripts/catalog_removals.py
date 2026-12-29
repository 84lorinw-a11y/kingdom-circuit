"""Owner-requested removals and publication holds for refreshed shows."""
import json
import re
from copy import deepcopy
from pathlib import Path
from urllib.parse import urlsplit

# September 28: the owner removed Jay Kalyl from the curated database and
# explicitly requested removal of his profile and every show from the site.
# October 2: remove Propaganda's artist entry and performances, including
# archived/collector records. Host-only billing at another artist's event is
# not a separately confirmed performance by the removed artist.
REMOVED_ARTISTS = {"jay kalyl", "propaganda"}
REVIEW_FILE = Path(__file__).resolve().parents[1] / "config/review-held-events.json"
LOCATION_REVIEW_ID = "official:023c040d4ea33e120949"
# Owner decisions below apply to individual performances.
# Retain the source snapshots and rationale in config/review-held-events.json.
OWNER_REJECTED_OCCURRENCES = {
    "2026-11-11": {
        "urls": {("posh.vip", "/e/praise-party-skate-night-edition")},
        "bandsintown_ids": set(),
    },
    "2026-11-15": {
        "urls": {("merrymancenter.org", "/events/b-shoc")},
        "bandsintown_ids": set(),
    },
    "2026-12-04": {
        "event_ids": {"noche-de-adoracion-laredo-2026-12-04"},
        "urls": {("envivoticket.com", "/event/noche-adoracion-laredo")},
        "bandsintown_ids": set(),
    },
    "2026-12-05": {
        "event_ids": {
            "winterslam-toyalove-2026-12-05",
            "christmas-music-fest-juncos-2026-12-05",
            "noche-de-adoracion-san-antonio-2026-12-05",
        },
        "urls": {
            ("instagram.com", "/p/Df0kxhHDe0S"),
            ("instagram.com", "/p/DgQkM0Rh91J"),
            ("envivoticket.com", "/event/noche-adoracion-san-antonio"),
        },
        "bandsintown_ids": set(),
    },
    "2026-12-06": {
        "event_ids": {"pastor-von-won-birthday-houston-2026-12-06"},
        "urls": {("instagram.com", "/p/Dgb8zrUBcM9")},
        "bandsintown_ids": set(),
    },
    "2026-12-07": {
        "event_ids": {"roll-out-skate-party-concert-cincinnati-2026-12-07"},
        "urls": {("instagram.com", "/p/Dgag-IqRz1R")},
        "bandsintown_ids": set(),
    },
    "2026-12-12": {
        "event_ids": {
            "annual-christmas-banquet-irvington-2026-12-12", "eventbrite:2003709362642",
            "egr-2026-12-12-jamestown-nd",
        },
        "urls": {("eventbrite.com", "/e/annual-christmas-banquet-2026-tickets-2003709362642")},
        "bandsintown_ids": set(),
    },
    "2026-12-13": {
        "event_ids": {"official:22266e20021b7ab47403"},
        "urls": {
            ("miketeezymusic.com", "/event-details/mike-teezy-day-dance-crafts-event"),
            ("music.apple.com", "/us/concerts/ce.e7630a43-33a6-4b8a-8013-3ca99bd35948"),
        },
        "bandsintown_ids": {"109174921"},
    },
    "2026-12-16": {
        "event_ids": {"ottawas-only-auzi-stevens-2026-12-16"},
        "urls": {("revelreetickets.com", "/ottawas-only-auzi-stevens")},
        "bandsintown_ids": set(),
    },
    "2026-12-18": {
        "urls": {("instagram.com", "/p/Dgf54LiPIYe")},
        "bandsintown_ids": {"1041116185"},
    },
    "2026-12-19": {
        "event_ids": {"good-companie-third-annual-toy-drive-pomona-2026-12-19"},
        "urls": {
            ("instagram.com", "/p/DgtrsADhzb0"),
            ("instagram.com", "/reel/Dg0LGRGJiek"),
            ("instagram.com", "/p/DgdydLnOfj0"),
        },
        "bandsintown_ids": set(),
    },
    "2027-01-19": {
        "urls": {("itickets.com", "/events/487874"), ("anthony-evans.com", "/worshiptheevent")},
        "bandsintown_ids": {"1040924210"},
    },
    "2027-01-20": {
        "urls": {("itickets.com", "/events/487967"), ("anthony-evans.com", "/worshiptheevent")},
        "bandsintown_ids": {"1041048005"},
    },
    "2027-01-21": {
        "urls": {("itickets.com", "/events/487875"), ("anthony-evans.com", "/worshiptheevent")},
        "bandsintown_ids": {"1040923712"},
    },
}


def removed_artist(name):
    return re.sub(r"[\s_-]+", " ", str(name or "").casefold()).strip() in REMOVED_ARTISTS


def misattributed_event(event):
    # The provider describes the Marv supporting Saxsquatch as a house act.
    # A name alone cannot connect this booking to @marvrogers. Retain history.
    # https://www.bandsintown.com/e/1041284150-marv-at-mercury-ballroom
    if (event.get("id") == "bandsintown:1041284150"
            and event.get("startDate") == "2027-02-11"
            and str(event.get("bandsintownArtistId")) == "213893"
            and event.get("bandsintownIdentity") == "exact_name_or_alias"):
        return True
    # The owner already rejected this Miami provider match in the Stixx
    # removal workflow. Apply that decision to archive rendering too, so a
    # clean rebuild cannot recreate the page or links to the wrong performer.
    if (str(event.get('id') or '').removeprefix('manual:') == 'bandsintown:1040008273'
            or str(event.get('bandsintownEventId') or '') == '1040008273'):
        return True
    # November 20: this exact Dallas booking is the local rock quartet,
    # not the Christian rap duo. Retain raw history and other GRITS shows.
    if event.get("startDate") == "2026-12-16":
        if (str(event.get("id") or "").removeprefix("manual:") == "bandsintown:1040895160"
                or str(event.get("bandsintownEventId") or "") == "1040895160"):
            return True
        for field in ("officialUrl", "ticketUrl"):
            try:
                url = urlsplit(str(event.get(field) or ""))
                host = (url.hostname or "").lower().removeprefix("www.")
                port = url.port
            except ValueError:
                continue
            if (url.scheme not in {"http", "https"} or url.username or url.password
                    or port not in {None, 443 if url.scheme == "https" else 80}):
                continue
            if host == "bandsintown.com" and re.fullmatch(r"/[et]/1040895160(?:-[^/]+)?/?", url.path):
                return True
            if host == "prekindle.com" and url.path.rstrip("/") == "/event/79173-grits-band-holiday-show-dallas":
                return True
    # The Jan 23 idol concert bills @altarego_info (NJ/NY idol duo), not
    # @altaregorecords (Bo Fisher / Justo Chalaire). Keep raw evidence/history.
    if event.get("startDate") == "2027-01-23":
        if str(event.get("id") or "").removeprefix("manual:") == "bandsintown:1040675970":
            return True
        for field in ("officialUrl", "ticketUrl"):
            try:
                url = urlsplit(str(event.get(field) or ""))
                host = (url.hostname or "").lower().removeprefix("www.")
            except ValueError:
                continue
            if url.scheme not in {"http", "https"}:
                continue
            if host == "bandsintown.com" and re.fullmatch(r"/[et]/1040675970(?:[-/].*)?", url.path):
                return True
            if host == "eventbrite.com" and url.path.endswith("-tickets-2003227249629"):
                return True
    # November 5 review: this exact Betsy booking features the Miami jazz
    # pianist, not the Christian singer in our Ryan Ellis roster. Preserve the
    # original evidence/history; exclude only this reviewed date and identity.
    if event.get("startDate") != "2026-11-13":
        return False
    if str(event.get("id") or "").removeprefix("manual:") == "bandsintown:1040781482":
        return True
    for field in ("officialUrl", "ticketUrl"):
        try:
            url = urlsplit(str(event.get(field) or ""))
            host = (url.hostname or "").lower().removeprefix("www.")
        except ValueError:
            continue
        if url.scheme not in {"http", "https"}:
            continue
        if host == "bandsintown.com" and re.fullmatch(r"/[et]/1040781482(?:[-/].*)?", url.path):
            return True
        if host == "thebetsyhotel.com" and url.path.rstrip("/") == (
            "/event-calendar/live-music-intergenerational-jazz-ellis-duo-13"
        ):
            return True
    return False


def owner_rejected_occurrence(event):
    reviewed = OWNER_REJECTED_OCCURRENCES.get(event.get("startDate"))
    if not reviewed:
        return False
    provider_ids = reviewed["bandsintown_ids"]
    event_id = str(event.get("id") or "").removeprefix("manual:")
    if event_id in reviewed.get("event_ids", ()):
        return True
    if (event_id in {"bandsintown:" + value for value in provider_ids}
            or str(event.get("bandsintownEventId") or "") in provider_ids):
        return True
    for field in ("officialUrl", "ticketUrl", "registrationUrl"):
        raw = str(event.get(field) or "")
        if any(character.isspace() for character in raw):
            continue
        try:
            url = urlsplit(raw)
            host = (url.hostname or "").lower().removeprefix("www.")
            port = url.port
        except ValueError:
            continue
        if (url.scheme not in {"http", "https"} or url.username or url.password
                or port not in {None, 443 if url.scheme == "https" else 80}):
            continue
        path = url.path.rstrip("/")
        if (host, path) in reviewed["urls"]:
            return True
        if host == "bandsintown.com":
            match = re.fullmatch(r"/[et]/(\d+)(?:-[^/]+)?", path)
            if match and match[1] in provider_ids:
                return True
    return False


def withheld_event(event):
    if owner_rejected_occurrence(event):
        return True
    # CrossOver 27 is now listed with the complete organizer bill. Keep the
    # partial BIG FIL provider listing and duplicate imports off the calendar.
    if (
        event.get("startDate") == "2026-12-31"
        and str(event.get("id") or "").removeprefix("manual:")
        != "crossover-2027-kelo-cho-big-fil-jacksonville-2026-12-31"
        and (
            str(event.get("id") or "").removeprefix("manual:")
            == "bandsintown:1041360018"
            or (
                str(event.get("state") or "").casefold().strip() == "fl"
                and "2820 gibson road" in (
                    str(event.get("address") or "") + " "
                    + str(event.get("venue") or "")
                ).casefold()
                and any(str(name).casefold().strip() in {"big fil", "kelo cho"}
                        for name in event.get("artists", []))
            )
        )
    ):
        return True
    # This newly syndicated Ryan Ellis booking is the same Feb 20 Silo Room
    # event as Eventbrite 2005927517202. Its confirmed bill includes RIVA
    # and secular R&B/hip-hop opener MF DOMO; it has not been selected for
    # the curated CHH calendar. Match the occurrence across source-ID changes.
    if (
        event.get("startDate") == "2027-02-20"
        and str(event.get("city") or "").casefold().strip() == "san diego"
        and str(event.get("state") or "").casefold().strip() == "ca"
        and str(event.get("venue") or "").casefold().strip() == "the silo room"
        and any(str(name).casefold().strip() == "ryan ellis"
                for name in event.get("artists", []))
    ):
        return True
    # These three RWG Tour occurrences were reviewed on Dec 23 and held until
    # their physical venues and public admission can be verified. Bandsintown
    # later issued new IDs for the same Poolville and Oak Park dates. Match the
    # artist, tour and locality too, so a source-ID change cannot publish a
    # held occurrence. Other 808 BEEZY bookings remain eligible for review.
    rwg_held_occurrences = {
        ("2027-01-19", "poolville", "tx"),
        ("2027-01-20", "boyd", "tx"),
        ("2027-01-28", "oak park", "il"),
    }
    if (
        (
            str(event.get("startDate") or ""),
            str(event.get("city") or "").casefold().strip(),
            str(event.get("state") or "").casefold().strip(),
        ) in rwg_held_occurrences
        and any(str(name).casefold().strip() == "808 beezy"
                for name in event.get("artists", []))
        and str(event.get("title") or event.get("tour") or "").casefold().strip()
        == "rwg tour 2027"
    ):
        return True
    # Keep the original source identities held even if a provider omits fields.
    if (event.get("startDate"), str(event.get("id") or "").removeprefix("manual:")) in {
        ("2027-01-19", "bandsintown:109318618"),
        ("2027-01-20", "bandsintown:109318644"),
        ("2027-01-28", "bandsintown:109318662"),
    }:
        return True
    # The Feb 13 Los Angeles lineup confirms 1K Phew; Suwanee's set is still unverified.
    # Keep this exact occurrence in review without suppressing other Ignition stops.
    if event.get("startDate") == "2027-02-13" and (
        str(event.get("id") or "").removeprefix("manual:") in {
            "bandsintown:1040595947", "official:540ae4cdd11793a36815",
            # Same dated ticket identity on Reach's individual artist page.
            "official:02cce103d49360fdb9be",
        }
        or str(event.get("bandsintownEventId") or "") == "1040595947"
    ):
        return True
    # Artist's November 7 listing explicitly says he is a beat-battle judge,
    # not a performer. Keep the real Flavor Fest concert and other K-Drama sets.
    if event.get("startDate") == "2026-11-07" and (
        str(event.get("id") or "").removeprefix("manual:") == "bandsintown:109046095"
        or any(re.search(r"bandsintown\.com/[et]/109046095(?:[/?#-]|$)",
                         str(event.get(field) or ""))
               for field in ("officialUrl", "ticketUrl"))
    ):
        return True
    # October 8: owner rejected this specific event because the artist match
    # is not reliable. Keep future source refreshes from publishing it.
    rejected_url = "https://www.kingdomtix.org/events/ec10348c-3f78-4c97-95d6-587a5f5fb380"
    if any(str(event.get(field) or "").split("?")[0].rstrip("/") == rejected_url
           for field in ("officialUrl", "ticketUrl")):
        return True
    # Owner authorized withholding this conflicting booking on October 6.
    # It is not a cancellation and not the separate October 10 JWoodz event.
    # A later rescheduled date is eligible for a new review rather than blocked.
    if event.get("startDate") == "2026-11-14" and (
        str(event.get("id") or "").removeprefix("manual:") == "cj-emulous-kickback-grand-prairie-2026"
        or any(str(event.get(field) or "").split("?")[0].rstrip("/") ==
               "https://www.cjemulous.com/event-details/the-kickback-w-cj-emulous"
               for field in ("officialUrl", "ticketUrl"))
    ):
        return True
    return False


def _location_review_identity(event):
    # The artist calendar pairs Texas Motorplex with a Florida locality.
    # November 6: the owner accepts the artist calendar's booking, but neither
    # conflicting location. Keep its exact identity available for redaction.
    if event.get("startDate") != "2026-11-21":
        return False
    if str(event.get("id") or "").removeprefix("manual:") in {
        LOCATION_REVIEW_ID, "bandsintown:1040798191"
    }:
        return True
    if str(event.get("bandsintownEventId") or "") == "1040798191":
        return True
    for field in ("officialUrl", "ticketUrl"):
        raw = str(event.get(field) or "")
        if any(character.isspace() for character in raw):
            continue
        try:
            url = urlsplit(raw)
            host = (url.hostname or "").lower().removeprefix("www.")
            port = url.port
        except ValueError:
            continue
        if (url.scheme in {"http", "https"} and host == "bandsintown.com"
                and not url.username and not url.password
                and port in {None, 443 if url.scheme == "https" else 80}
                and re.fullmatch(r"/[et]/1040798191(?:-[^/]+)?/?", url.path)):
            return True
    return False


def _location_resolution():
    """Only a complete, explicitly approved repository review releases the hold."""
    try:
        records = json.loads(REVIEW_FILE.read_text())
    except (OSError, ValueError):
        return None
    if not isinstance(records, list):
        return None
    for record in records:
        if not isinstance(record, dict) or not (
            record.get("excludedEventId") == LOCATION_REVIEW_ID
            and record.get("reviewStatus") == "resolved_location_confirmed"
            and record.get("publish") is True
        ):
            continue
        event = record.get("resolvedEvent")
        if (not isinstance(event, dict) or event.get("id") != LOCATION_REVIEW_ID
                or event.get("startDate") != "2026-11-21"
                or event.get("locationUnconfirmed") is not False):
            continue
        required = ("title", "venue", "address", "city", "state", "country",
                    "timezone", "startTime", "endTime", "startDateTime", "endDateTime",
                    "officialUrl")
        if not all(isinstance(event.get(key), str) and event[key].strip() for key in required):
            continue
        if not isinstance(event.get("artists"), list) or "1K Phew" not in event["artists"]:
            continue
        return event
    return None


def location_review_event(event):
    return _location_review_identity(event) and _location_resolution() is None


def resolved_location_event(event):
    return _location_review_identity(event) and _location_resolution() is not None


def public_event(event):
    """Project reviewed facts without mutating historical/provider evidence.

    Provider refreshes may reintroduce the conflicting venue/locality or a new
    provider ID. Keep raw history and the source input intact; sanitize only
    the independent publication copy, using the exact dated identity above.
    """
    result = deepcopy(event)
    # The Reach reimport reset this published IGNITE date's discovery clock.
    # Preserve the earlier timestamp from its archive and Dec 18 release.
    if (event.get("id") == "official:cde1a2706c5bce21d85d"
            and event.get("startDate") == "2027-01-28"
            and event.get("city") == "Austell" and event.get("state") == "GA"):
        original = "2026-12-12T11:19:38Z"
        result["firstSeen"] = min(original, event.get("firstSeen") or original)
    # YAM's official address is 9850 Walnut Hill #427, Dallas, TX 75238:
    # https://yoga-art-music.com/ . The provider substituted a neighborhood
    # for the accepted municipality. Scope the correction to this booking.
    if (str(event.get("id") or "").removeprefix("manual:") == "bandsintown:109183179"
            and event.get("startDate") == "2027-02-06"
            and str(event.get("venue") or "").strip().casefold() == "the gallery at yam"
            and event.get("state") == "TX" and event.get("country") == "US"
            and str(event.get("city") or "").strip().casefold() == "north east dallas"):
        result["city"] = "Dallas"
    # This Apple concert links directly to the same Bandsintown occurrence.
    # Its UTC timestamps were copied as local clock/date prefixes. Correct
    # only these exact dated identities, including stale provider reimports.
    if (event.get("startDate") == "2026-12-13"
            and str(event.get("id") or "").removeprefix("manual:") in {
                "official:22266e20021b7ab47403", "bandsintown:109174921"
            }):
        result.update({
            "endDate": "2026-12-13", "startTime": "16:00", "endTime": "19:00",
            "timezone": "America/New_York",
            "startDateTime": "2026-12-13T16:00:00-05:00",
            "endDateTime": "2026-12-13T19:00:00-05:00",
        })
        first_seen = "2026-11-19T11:45:04Z"
        result["firstSeen"] = min(first_seen, result.get("firstSeen") or first_seen)
    if (event.get("id") == "bandsintown:1040991380"
            and event.get("startDate") == "2027-01-08"):
        # The ticket ID survived two date changes; its first appearance is in September.
        first_seen = "2026-09-19T14:02:41Z"
        result.update({
            "firstSeen": min(first_seen, result.get("firstSeen") or first_seen),
            "startTime": "20:00", "timezone": "America/Chicago",
            "startDateTime": "2027-01-08T20:00:00-06:00",
            "previousStartDate": "2026-11-21",
            "officialUrl": "https://www.livenation.com/event/G5viZ_KAyZVfn/pastor-mike-jr-live",
            "ticketUrl": "https://www.ticketmaster.com/pastor-mike-jr-live-monroe-louisiana-01-08-2027/event/1B0065317903452A",
            "ticketUrlVerified": True,
        })
        if str(event.get("status") or "scheduled").casefold() == "scheduled":
            result["status"] = "rescheduled"
    if not _location_review_identity(event):
        return result
    # Retained history records this exact booking on November 3. A provider
    # reimport must not restart its seven-day New Shows discovery window.
    first_seen = '2026-11-03T18:56:47Z'
    result['firstSeen'] = min(first_seen, result.get('firstSeen') or first_seen)
    try:
        from .show_information_model import is_private_event
    except ImportError:
        from show_information_model import is_private_event
    if is_private_event(event):
        result["private"] = True
    resolution = _location_resolution()
    if resolution is not None:
        # Remove stale provider geography, clocks and admission claims before
        # overlaying the explicit review. Identity, continuity and status stay
        # attached to the input record; a stale scheduled seed cannot reopen it.
        for field in (
            "venueCity", "address2", "suite", "fullAddress", "latitude", "longitude",
            "lat", "lng", "lon", "geo", "coordinates", "doorsTime", "registrationTime",
            "registrationLocation", "registrationUrl", "primaryTimeKind", "description",
            "admissionRestriction", "ageRestriction", "offers", "offer", "priceAmount",
            "priceCurrency", "ticketStatus",
        ):
            result.pop(field, None)
        fields = (
            "title", "startDate", "endDate", "venue", "address", "city", "state",
            "postalCode", "country", "timezone", "startTime", "endTime", "startDateTime",
            "endDateTime", "artists", "headliner", "advertisedBilling", "officialBill",
            "lineupExplicit", "musicConfirmed", "eventType", "officialUrl", "ticketUrl",
            "ticketUrlVerified", "registrationUrlVerified", "price", "organizer",
            "organizerUrl", "publicDescription", "scheduleNote", "image", "imageType",
            "imagePosition", "imageOverride", "imageSource", "imageSourceUrl", "confidence",
            "locationUnconfirmed", "sourceName", "authority", "lastVerified", "auditVerified",
            "doorsTime", "scheduleDetails", "confirmedMusicalBilling",
        )
        for field in fields:
            if field in resolution:
                result[field] = deepcopy(resolution[field])
        if str(event.get("status") or "").casefold() not in {
            "cancelled", "canceled", "postponed", "rescheduled", "private", "merged"
        }:
            result["status"] = resolution.get("status", "scheduled")
        sources = result.setdefault("sources", [])
        if isinstance(sources, list):
            sources.extend(deepcopy(source) for source in resolution.get("sources", [])
                           if source not in sources)
        return result
    result.update({
        "locationUnconfirmed": True,
        "title": "1K Phew — Live performance",
        "officialUrl": "https://www.reachrecords.com/artists/1k-phew/",
        "ticketUrlVerified": False,
        "registrationUrlVerified": False,
        "publicDescription": "1K Phew's official artist calendar lists a performance on November 21, 2026. Location and important show details are not confirmed.",
        "scheduleNote": "Location, venue, start time, admission and ticket details are not confirmed. Check the official artist calendar for updates before making plans.",
    })
    for field in (
        "venue", "venueCity", "city", "state", "address", "address2", "suite",
        "postalCode", "fullAddress", "latitude", "longitude", "lat", "lng", "lon",
        "geo", "coordinates", "timezone", "startTime", "endTime", "startDateTime",
        "endDateTime", "doorsTime", "registrationTime", "registrationLocation",
        "primaryTimeKind", "ticketUrl", "registrationUrl", "description",
    ):
        result[field] = ""
    return result


def removed_event(event):
    if withheld_event(event) or misattributed_event(event):
        return True
    names = [event.get("headliner"), *event.get("artists", []),
             *event.get("advertisedBilling", []), *event.get("officialBill", [])]
    if any(removed_artist(name) for name in names):
        return True
    # Retain the removal even if a stale feed omits the artist association.
    return bool(re.search(r"\b(?:jay[\s_-]*kalyl|propaganda)\b", " ".join(
        str(event.get(key) or "") for key in ("id", "title")), re.I))


def apply(root: Path):
    for relative in ("events.json", "supplemental-events.json", "config/manual-events.json", "event-history.json"):
        path = root / relative
        if not path.exists():
            continue
        data = json.loads(path.read_text())
        rows = data.get("events", []) if isinstance(data, dict) else data
        kept = [entry for entry in rows if not removed_event(entry.get("event", entry))
                or (relative == "event-history.json" and (
                    misattributed_event(entry.get("event", entry))
                    or location_review_event(entry.get("event", entry))))]
        if relative in {"events.json", "supplemental-events.json"}:
            kept = [public_event(entry) for entry in kept]
        if kept == rows:
            continue
        if isinstance(data, dict):
            data["events"] = kept
        else:
            data = kept
        path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    apply(Path(__file__).resolve().parents[1])


