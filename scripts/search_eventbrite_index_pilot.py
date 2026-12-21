#!/usr/bin/env python3
"""Find indexed Eventbrite ticket links for review on a capped GitHub Actions run."""

import argparse
from collections import defaultdict
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from zoneinfo import ZoneInfo


DOMAINS = ("eventbrite.com", "eventbrite.ca")
HOSTS = {host for domain in DOMAINS for host in (domain, f"www.{domain}")}
MAX_SEARCHES = 20
TICKET_PATH = re.compile(r"/e/[A-Za-z0-9_%+.,'()!~-]*?([0-9]{8,})/?$")


def ticket(url):
    if not isinstance(url, str):
        return None
    try:
        parts = urlsplit(url)
    except ValueError:
        return None
    if parts.scheme not in ("http", "https") or parts.netloc.lower() not in HOSTS:
        return None
    match = TICKET_PATH.fullmatch(parts.path)
    if not match:
        return None
    return match[1], f"https://{parts.netloc.lower()}{parts.path.rstrip('/')}"


def pilot_inputs(source, today, limit):
    if type(limit) is not int or not 1 <= limit <= MAX_SEARCHES:
        raise ValueError("The pilot is limited to 1–20 searches")
    artists = json.loads((source / "config/artists.json").read_text())
    if not isinstance(artists, list) or any(not isinstance(row, dict) for row in artists):
        raise ValueError("The artist roster must be an array of records")
    enabled = [row for row in artists if row.get("enabled", True)]
    if any(not isinstance(row.get("name"), str) or not row["name"].strip() for row in enabled):
        raise ValueError("Every enabled artist needs a name")
    roster = {row["name"]: row for row in artists if row.get("enabled", True) and row.get("name")}
    if len(roster) != len(enabled):
        raise ValueError("The enabled artist roster contains duplicate names")
    controls = defaultdict(set)
    canada = set()
    known = set()
    for name in ("events.json", "supplemental-events.json", "config/manual-events.json"):
        for event in json.loads((source / name).read_text()):
            urls = [ticket(event.get(field)) for field in ("ticketUrl", "officialUrl", "announcementUrl")]
            ids = {item[0] for item in urls if item}
            known.update(ids)
            status = str(event.get("status", "")).lower()
            admission = str(event.get("admission", "")).lower()
            if (not ids or event.get("startDate", "") < today or status in
                {"cancelled", "canceled", "postponed", "private", "invite-only"} or
                admission in {"private", "invite-only", "invitation-only"}):
                continue
            names = set(event.get("artists") or ())
            if isinstance(event.get("headliner"), str):
                names.add(event["headliner"])
            for artist in names & roster.keys():
                controls[artist].update(ids)
                if str(event.get("country", "")).lower() in {"ca", "can", "canada"}:
                    canada.add(artist)
    confirmed = sorted(controls, key=lambda name: (name not in canada, name.casefold()))
    sample_names = confirmed[:max(1, (limit + 1) // 2)]
    sample_names += [name for name in roster if name not in controls]
    sample_names = (sample_names + [name for name in confirmed if name not in sample_names])[:limit]
    return [roster[name] for name in sample_names], controls, known, len(roster)


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def request_data(artist):
    names = [artist["name"]]
    aliases = artist.get("aliases") or []
    if isinstance(aliases, str):
        aliases = [aliases]
    for alias in aliases:
        if isinstance(alias, str) and alias.strip() and alias.casefold() not in {n.casefold() for n in names}:
            names.append(alias)
    name = " OR ".join('"' + n.replace('"', '').strip() + '"' for n in names[:4])
    return {
        "query": f"({name}) upcoming live music concert festival tickets",
        "search_depth": "basic",
        "topic": "general",
        "max_results": 8,
        "include_domains": list(DOMAINS),
        "include_domains_mode": "restrict",
        "auto_parameters": False,
        "include_answer": False,
        "include_raw_content": False,
        "include_usage": True,
    }


def search(artist, key):
    request = Request(
        "https://api.tavily.com/search",
        data=json.dumps(request_data(artist)).encode(),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        method="POST",
    )
    with build_opener(NoRedirects()).open(request, timeout=15) as response:
        return json.load(response)


def run_pilot(artists, controls, known, key, lookup=search):
    if not 1 <= len(artists) <= MAX_SEARCHES:
        raise ValueError("The pilot is limited to 1–20 searches")
    report = {
        "status": "completed_sample",
        "attempted": 0,
        "responded": 0,
        "reportedCredits": 0,
        "indexedTickets": [],
        "controls": [],
        "artistChecks": [],
    }
    indexed = {}
    for artist in artists:
        name = artist["name"]
        check = {"artist": name, "status": "attempted"}
        report["artistChecks"].append(check)
        report["attempted"] += 1
        try:
            result = lookup(artist, key)
            credits = result["usage"]["credits"]
            hits = result["results"]
            if type(credits) is not int or credits != 1 or not isinstance(hits, list):
                check["status"] = "invalid_response"
                report.update(status="stopped", reason="Unexpected search response or credit count")
                break
        except HTTPError as error:
            check.update(status="failed", httpStatus=error.code)
            report.update(status="stopped", reason=f"Tavily returned HTTP {error.code}")
            break
        except (OSError, URLError, KeyError, TypeError, ValueError):
            check["status"] = "failed"
            report.update(status="stopped", reason="Search response unavailable or invalid")
            break
        report["responded"] += 1
        report["reportedCredits"] += credits
        check["status"] = "responded"
        seen = set()
        for hit in hits:
            found = ticket(hit.get("url")) if isinstance(hit, dict) else None
            if not found:
                continue
            event_id, url = found
            seen.add(event_id)
            lead = indexed.setdefault(event_id, {
                "eventbriteId": event_id,
                "ticketUrl": url,
                "alreadyListed": event_id in known,
                "foundForQueries": [],
                "reviewStatus": "unverified",
            })
            if name not in lead["foundForQueries"]:
                lead["foundForQueries"].append(name)
        if name in controls:
            report["controls"].append({
                "artist": name, "expectedIds": sorted(controls[name]),
                "rediscoveredIds": sorted(seen & controls[name]),
            })
        check["ticketIdsReturned"] = sorted(seen)
    report["indexedTickets"] = list(indexed.values())
    report["newLeadsForReview"] = [lead for lead in indexed.values() if not lead["alreadyListed"]]
    report["notAttemptedArtists"] = [row["name"] for row in artists[report["attempted"]:]]
    return report


def write_summary(report):
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if not summary:
        return
    lines = [
        "## Eventbrite search pilot",
        f"Status: **{report['status']}**",
        f"Enabled roster: {report['enabledRosterCount']}. Sample prepared: {report['sampleArtists']}.",
        f"Searches attempted: {report['attempted']}. Valid responses: {report.get('responded', 0)}.",
        f"API-reported credits: {report['reportedCredits']}. Limit per run: {MAX_SEARCHES} requests.",
        f"New unverified ticket leads: {len(report.get('newLeadsForReview', []))}.",
        "This is a sample, not a completed daily roster scan. No shows were published or removed.",
        "Search results can miss newly announced events. Artist identity, performance, location, date, and public admission still require source review.",
    ]
    if report.get("reason"):
        lines.append(report["reason"])
    with open(summary, "a", encoding="utf-8") as output:
        output.write("\n\n".join(lines) + "\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=Path("."))
    parser.add_argument("--report", type=Path, default=Path("eventbrite-pilot.json"))
    parser.add_argument("--limit", type=int, choices=range(1, MAX_SEARCHES + 1), default=MAX_SEARCHES)
    parser.add_argument("--search", action="store_true", help="Run the bounded live API test")
    args = parser.parse_args()

    day = datetime.now(ZoneInfo("America/Los_Angeles")).date().isoformat()
    artists, controls, known, roster_count = pilot_inputs(args.source, day, args.limit)
    if not artists:
        parser.error("No current tracked artists in the source checkout")
    if args.search:
        key = os.environ.get("TAVILY_API_KEY", "").strip()
        if not key:
            report = {"status": "not_configured", "attempted": 0, "reportedCredits": 0,
                      "reason": "Set the TAVILY_API_KEY repository secret for a live test"}
        else:
            report = run_pilot(artists, controls, known, key)
    else:
        report = {"status": "dry_run", "queriesPrepared": len(artists), "attempted": 0,
                  "reportedCredits": 0, "controlArtists": sum(a["name"] in controls for a in artists)}
    report["checkedAt"] = datetime.now(timezone.utc).isoformat()
    report["sourceSha"] = os.environ.get("GITHUB_SHA", "")
    report["runId"] = os.environ.get("GITHUB_RUN_ID", "")
    report["coverage"] = "sample_only"
    report["enabledRosterCount"] = roster_count
    report["sampleArtists"] = len(artists)
    report["publicationAuthorized"] = False
    args.report.write_text(json.dumps(report, indent=2) + "\n")
    write_summary(report)
    counts = {key: value for key, value in report.items() if key not in {
        "indexedTickets", "controls", "newLeadsForReview", "artistChecks", "notAttemptedArtists"}}
    if args.search and "indexedTickets" in report:
        counts["indexedTicketCount"] = len(report["indexedTickets"])
        counts["knownTicketsRediscovered"] = len({event_id for row in report["controls"]
                                                 for event_id in row["rediscoveredIds"]})
    print(json.dumps(counts))
    return int(report["status"] in {"stopped", "not_configured"})


if __name__ == "__main__":
    raise SystemExit(main())
