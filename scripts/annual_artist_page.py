"""Render the searchable yearly artist ranking as a static, indexable page."""

from datetime import date
from html import escape
import json
from pathlib import Path
from string import Template


SITE = "https://kingdomcircuit.com"
TEMPLATE = Path(__file__).resolve().parents[1] / "templates" / "annual-artist-totals.html.tmpl"


def render_page(ranking):
    year = int(ranking["year"])
    canonical = f"{SITE}/chh/shows/{year}/totals/"
    title = f"{year} Christian Hip Hop Concerts | Show Totals by Artist"
    description = (
        f"See which CHH artists have the most {year} shows listed across the US and "
        "Canada. Search every artist Kingdom Circuit tracks and explore their concert dates."
    )
    as_of = date.fromisoformat(ranking["as_of"][:10])
    rows = []
    for artist in ranking["rows"]:
        name = escape(artist["name"])
        url = escape(SITE + artist["path"], quote=True)
        aliases = escape(" ".join(artist["aliases"]), quote=True)
        count = int(artist["count"])
        rank = str(int(artist["rank"])) if artist["rank"] is not None else '<span aria-label="Unranked">—</span>'
        rows.append(
            f'<tr data-aliases="{aliases}" data-count="{count}">'
            f'<td class="place">{rank}</td><th scope="row"><a href="{url}">{name}</a></th>'
            f'<td class="count">{count}</td></tr>'
        )
    schema = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "CollectionPage", "@id": canonical, "url": canonical,
             "name": title, "description": description, "inLanguage": "en",
             "publisher": {"@type": "Organization", "name": "Kingdom Circuit", "url": SITE}},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": i, "name": name, "item": url}
                for i, (name, url) in enumerate([
                    ("Kingdom Circuit", SITE + "/"), ("Shows", SITE + "/shows/"),
                    (f"{year} show totals", canonical)], 1)
            ]},
        ],
    }
    return Template(TEMPLATE.read_text(encoding="utf-8")).substitute(
        year=year, title=escape(title), description=escape(description, quote=True),
        canonical=canonical, schema=json.dumps(schema, ensure_ascii=False).replace("</", "<\\/"),
        iso_date=as_of.isoformat(), display_date=f"{as_of:%b} {as_of.day}, {as_of.year}",
        roster_size=len(rows), with_shows=ranking["artists_with_shows"],
        listed_shows=ranking["listed_shows"], rows="\n".join(rows),
    )
