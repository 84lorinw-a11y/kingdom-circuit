"""Build the projected show totals from the final published calendar and the site archive."""
import argparse
import json
from pathlib import Path
from xml.etree import ElementTree

from annual_artist_counts import build_ranking
from annual_artist_page import render_page
from mobile_discovery import Document


ROOT = Path(__file__).resolve().parents[1]
ROUTE = "/chh/shows/2027/totals/"
ORIGIN = "https://kingdomcircuit.com"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def link_from_directory(html):
    doc = Document(html)
    actions = doc.one(lambda node: node.has("kc-rd-directory-actions"))
    if any(node.tag == "a" and node.attrs.get("href") == ROUTE for node in actions.children):
        return html
    link = f'<a class="kc-rd-button kc-rd-button--secondary" href="{ROUTE}">2027 show totals by artist</a>'
    return html[:actions.closing_start] + link + html[actions.closing_start:]


def build(site, source, history, *, check=False):
    private_ids = set()
    for event in read_json(source / "config/private-events.json"):
        private_ids.add(event["id"])
        private_ids.update(event.get("mergedFromIds", []))
    ranking = build_ranking(
        read_json(site / "assets/fan-show-catalog.json"),
        read_json(site / "config/artists.json"),
        read_json(history),
        read_json(site / "events.json"),
        read_json(site / "supplemental-events.json"),
        year=2027,
        identity_overrides=read_json(source / "config/event-identity-overrides.json"),
        listed_private_ids=private_ids,
    )
    page = site / ROUTE.strip("/") / "index.html"
    contents = render_page(ranking)
    directory = site / "artists/index.html"
    directory_html = directory.read_text(encoding="utf-8")
    linked_directory = link_from_directory(directory_html)
    if check:
        if page.read_text(encoding="utf-8") != contents:
            raise ValueError("The published tracker differs from the current projected ranking")
        if linked_directory != directory_html:
            raise ValueError("The artist directory is missing its show totals link")
        urls = [node.text for node in ElementTree.parse(site / "sitemap.xml").iterfind(".//{*}loc")]
        if urls.count(ORIGIN + ROUTE) != 1:
            raise ValueError("The annual ranking needs one canonical sitemap entry")
        for row in ranking["rows"]:
            if not (site / row["path"].strip("/") / "index.html").is_file():
                raise ValueError(f'Artist profile missing from the site: {row["path"]}')
    else:
        page.parent.mkdir(parents=True, exist_ok=True)
        page.write_text(contents, encoding="utf-8")
        if linked_directory != directory_html:
            directory.write_text(linked_directory, encoding="utf-8")
    return {"route": ROUTE, "asOf": ranking["as_of"], "artists": len(ranking["rows"]),
            "artistsWithShows": ranking["artists_with_shows"], "shows": ranking["shows"]}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, required=True)
    parser.add_argument("--source", type=Path, default=ROOT)
    parser.add_argument("--history", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    print(json.dumps(build(args.site, args.source, args.history or args.source / "event-history.json",
                           check=args.check)))
