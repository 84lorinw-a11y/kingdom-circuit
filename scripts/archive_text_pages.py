"""Remove show artwork from canonical expired pages before sitemap fingerprinting."""
from __future__ import annotations

import json
from pathlib import PurePosixPath
from urllib.parse import urlsplit

from apply_social_preview import SOCIAL_PREVIEW_URL
from mobile_discovery import Document, replace_spans


IMAGE_SUFFIXES = {'.avif', '.gif', '.jpeg', '.jpg', '.png', '.svg', '.webp'}
SHOW_TYPES = {'Event', 'MusicEvent', 'Festival', 'WebPage', 'ItemPage', 'CollectionPage'}
TEXT_LAYOUT = ('<style id="kc-text-archive-layout">'
               '.event-detail>.event-detail-copy{grid-column:1/-1}</style>')


def _remove_schema_artwork(value):
    if isinstance(value, list):
        return [_remove_schema_artwork(item) for item in value]
    if not isinstance(value, dict):
        return value
    kinds = value.get('@type', [])
    kinds = kinds if isinstance(kinds, list) else [kinds]
    image_keys = set()
    if SHOW_TYPES.intersection(kinds):
        image_keys = {'image', 'photo', 'thumbnail', 'thumbnailUrl', 'primaryImageOfPage'}
    return {k: _remove_schema_artwork(v) for k, v in value.items() if k not in image_keys}


def text_only_archive_html(raw: str) -> str:
    """Strip the event visual while retaining facts, navigation and the site header.

    The caller classifies routes using url_continuity's confirmed expiry and
    current-catalog/redirect exclusions. Never infer expiry from a URL slug.
    """
    doc = Document(raw)
    main_ranges = [(n.opening_end, n.closing_start) for n in doc.nodes if n.tag == 'main']
    social_urls = {n.attrs.get('content') for n in doc.nodes if n.tag == 'meta'
                   and (n.attrs.get('property') or n.attrs.get('name') or '').lower()
                   in {'og:image', 'og:image:url', 'og:image:secure_url', 'twitter:image', 'twitter:image:src'}}
    brand_preview = social_urls == {SOCIAL_PREVIEW_URL}
    changes = []
    removed_to = -1
    for node in doc.nodes:
        if node.start < removed_to:
            continue
        attrs = node.attrs
        tag = node.tag
        remove = False
        if tag == 'meta':
            key = (attrs.get('property') or attrs.get('name') or '').lower()
            remove = ((not brand_preview and key.split(':')[:2] in (['og', 'image'], ['twitter', 'image']))
                      or attrs.get('itemprop', '').lower() in {'image', 'thumbnailurl'})
            if not brand_preview and key == 'twitter:card' and attrs.get('content') == 'summary_large_image':
                changes.append((node.start, node.end, '<meta name="twitter:card" content="summary">'))
        elif tag == 'link':
            rel = attrs.get('rel', '').lower().split()
            remove = ('image_src' in rel or attrs.get('itemprop') == 'image'
                      or ('preload' in rel and attrs.get('as') == 'image'))
        elif tag == 'script' and attrs.get('type') == 'application/ld+json':
            data = json.loads(raw[node.opening_end:node.closing_start])
            cleaned = _remove_schema_artwork(data)
            if cleaned != data:
                payload = json.dumps(cleaned, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
                changes.append((node.opening_end, node.closing_start, payload))
        elif any(start <= node.start < end for start, end in main_ranges):
            remove = (tag in {'img', 'picture'} or node.has('event-detail-media')
                      or node.has('event-image-enlarge'))
            if tag == 'a':
                target_path = urlsplit(attrs.get('href') or '').path
                remove = remove or PurePosixPath(target_path).suffix.lower() in IMAGE_SUFFIXES
        if remove:
            # A media wrapper can contain an enlargement link, picture and srcset.
            changes.append((node.start, node.end, ''))
            removed_to = node.end
    if any(n.has('event-detail-copy') for n in doc.nodes) and 'id="kc-text-archive-layout"' not in raw:
        head = doc.one(lambda n: n.tag == 'head')
        changes.append((head.closing_start, head.closing_start, TEXT_LAYOUT))
    return replace_spans(raw, changes)
