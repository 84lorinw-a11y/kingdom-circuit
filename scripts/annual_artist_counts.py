"""Project artist show totals from published calendar associations and retained dates."""
from collections import defaultdict
from datetime import date

from add_past_show_archives import artist_path, event_path, norm, trusted
from event_visibility import event_last_active_date
from permanent_state_pages import eligible


def _names(values):
    if isinstance(values, str):
        values = [values]
    return [value.get("name", "") if isinstance(value, dict) else value
            for value in values or []]


def _profile_lookup(rows):
    names = {norm(row["name"]): row["path"] for row in rows}
    candidates = defaultdict(set)
    for row in rows:
        for alias in row["aliases"]:
            candidates[norm(alias)].add(row["path"])
    for alias, paths in candidates.items():
        if alias and len(paths) == 1:
            names.setdefault(alias, next(iter(paths)))
    return names


def _eligible_listing(event):
    return eligible(event) and norm(event.get("status")) not in {"canceled", "cancelled", "postponed", "merged"}


def _qualifying_paths(event, assigned, profiles):
    if (not _eligible_listing(event)
            or norm(event.get("billingRole")) in {"judges", "judge", "host", "speaker", "speaking"}
            or norm(event.get("eventType")) in {"speaking", "speaking engagement", "livestream", "virtual"}
            or event.get("liveCHHMusicalPerformanceConfirmed") is False
            or event.get("musicConfirmed") is False):
        return set()

    def credited(fields):
        return {profiles.get(norm(name)) for key in fields for name in _names(event.get(key))}

    musical_roles = credited(("confirmedMusicalBilling", "mainShowArtists", "preShowArtists", "performers"))
    other_roles = credited(("speakers", "guestSpeakers", "hosts", "host", "judges")) - musical_roles
    return assigned - credited(("unconfirmedArtists", "nonPerformingArtists")) - other_roles


def build_ranking(catalog, roster, history, primary, supplemental, *, year=2027,
                  identity_overrides=None, listed_private_ids=()):
    """Positive totals receive competition ranks. Multiple billings per concert count once."""
    as_of = date.fromisoformat(catalog["asOf"])
    prefix = f"{year:04d}-"
    rows = [{"name": a["name"], "path": artist_path(a["name"]),
             "aliases": a.get("aliases") or []}
            for a in roster if a.get("name") and a.get("enabled") is not False]
    profiles = _profile_lookup(rows)
    paths = {row["path"] for row in rows}
    if len(paths) != len(rows) or paths != set(catalog["artists"]):
        raise ValueError("The published profile directory and the active artist roster disagree")

    by_path, by_id = {}, {}
    for event in [*supplemental, *primary]:
        if event.get("id"):
            by_id[event["id"]] = event
        for path in [event_path(event), *event.get("legacyEventPaths", [])]:
            by_path.setdefault(path, event)
        by_path[event.get("canonicalPath") or event_path(event)] = event

    aliases = {alias for merge in (identity_overrides or {}).get("merges", [])
               for alias in merge.get("aliasIds", [])}
    merged_dates = set()
    archived = history["events"]
    for event in [*primary, *supplemental, *(entry["event"] for entry in archived)]:
        merged_dates.update((alias, event.get("startDate")) for alias in event.get("mergedFromIds", []))

    assignments = defaultdict(set)
    for profile, concerts in catalog["artists"].items():
        for path in concerts:
            assignments[path].add(profile)
    concerts_by_artist = defaultdict(set)
    listed_shows = set()
    published = set()
    for listing in catalog["shows"]:
        path = listing["path"]
        if not listing["date"].startswith(prefix):
            continue
        published.add(path)
        event = by_path.get(path)
        if event is None and not assignments[path]:
            listed_shows.add(path)
            continue
        if event is None:
            raise ValueError(f"Published show has no matching source record: {path}")
        canonical = event.get("canonicalPath") or event_path(event)
        listed_shows.add(canonical)
        published.add(canonical)
        for profile in _qualifying_paths(event, assignments[path], profiles):
            concerts_by_artist[profile].add(canonical)

    if as_of.year >= year:
        # The archive can contain withdrawn advance bookings. Keep only listings
        # observed on or after the event date, and honor subsequent corrections.
        for record in archived:
            if not record.get("observedOnOrAfterEventDate"):
                continue
            snapshot = record["event"]
            event = by_id.get(snapshot.get("id"), snapshot)
            if (not str(event.get("startDate", "")).startswith(prefix)
                    or event_last_active_date(event) >= as_of.isoformat()
                    or event.get("id") in aliases
                    or (event.get("id"), event.get("startDate")) in merged_dates
                    or not (trusted(snapshot) or trusted(event))):
                continue
            private = norm(event.get("status")) == "private" or norm(event.get("admission")) == "private"
            if private and event.get("id") not in listed_private_ids:
                continue
            canonical = event.get("canonicalPath") or event_path(event)
            if canonical in published:
                continue
            if _eligible_listing(event):
                listed_shows.add(canonical)
            names = _names(event.get("artists")) or _names(event.get("headliner"))
            assigned = {profiles[norm(name)] for name in names if norm(name) in profiles}
            for profile in _qualifying_paths(event, assigned, profiles):
                concerts_by_artist[profile].add(canonical)

    for row in rows:
        row["count"] = len(concerts_by_artist[row["path"]])
    rows.sort(key=lambda row: (-row["count"], row["name"].casefold()))
    previous_count, rank = None, None
    for position, row in enumerate(rows, 1):
        if row["count"] != previous_count:
            rank = position if row["count"] else None
            previous_count = row["count"]
        row["rank"] = rank
    return {"year": year, "as_of": as_of.isoformat(), "rows": rows,
            "artists_with_shows": sum(row["count"] > 0 for row in rows),
            "listed_shows": len(listed_shows),
            "shows": len(set().union(*concerts_by_artist.values()))}
