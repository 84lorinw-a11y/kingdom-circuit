"""Remove elapsed show artwork from a generated site, retaining source and shared art."""

import hashlib
import html
import json
import re
from pathlib import Path
from urllib.parse import unquote


DEFAULT_RETIRED = Path(__file__).resolve().parents[1] / 'config' / 'retired-event-artwork.json'
IMAGE_SUFFIXES = {'.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg', '.ico', '.bmp', '.tif', '.tiff'}
NON_TEXT_SUFFIXES = IMAGE_SUFFIXES.difference({'.svg'}) | {
    '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.m4v', '.mov', '.m4a', '.mp3', '.wav', '.pdf', '.zip',
}
# A manifest describes the package itself and is never an independent consumer.
INVENTORIES = {'assets/optimized/manifest.json', 'publication-manifest.json', 'url-continuity-manifest.json'}
EXTENSIONS = r'(?:jpe?g|png|gif|webp|avif|svg|ico|bmp|tiff?)'
ORIGINAL = re.compile(r'(?<![\w.-])(assets/events/[^/\\"\'`<>?#\r\n]+?\.' + EXTENSIONS + r')(?=$|[^\w.])', re.I)
BASENAME = re.compile(r'(?<![\w.@+~-])[\w.@+~-]+\.' + EXTENSIONS + r'(?![\w.])', re.I)
VARIANT = re.compile(r'(?<![a-f\d])([a-f\d]{24})-w\d+\.webp\b')
DIGEST = re.compile(r'(?<![a-f\d])([a-f\d]{24})(?![a-f\d])')


def normalize(text):
    text = text.replace('\\/', '/').replace('\\u002F', '/').replace('\\u002f', '/')
    if '&' in text:
        text = html.unescape(text)
    return unquote(text) if '%' in text else text


def artwork_references(text):
    """Return event original paths and optimizer family IDs in raw HTML or JSON."""
    normalized = normalize(text)
    return set(ORIGINAL.findall(normalized)), set(VARIANT.findall(normalized))


def file_sha(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def safe_stage_file(site, relative):
    path = site / relative
    if path.resolve() != path or not path.is_relative_to(site):
        raise ValueError(f'Artwork path escapes the generated site or uses a symlink: {relative}')
    return path


def content_files(site):
    for path in site.rglob('*'):
        if path.is_symlink():
            raise ValueError(f'Unexpected symlink in generated site: {path}')
        if path.is_file():
            yield path


def prune_archived_artwork(site, archive_originals, archive_variant_ids=(), *, retired_originals=DEFAULT_RETIRED):
    """Drop only archive-owned files that have no consumer left in the final public tree.

    The caller identifies elapsed canonical events and removes their visual surfaces
    first. Read all active pages/feeds and independent uses again before removing
    files. Never edit repository inputs. A freshly built site can restore any show.
    """
    site = Path(site).resolve(strict=True)
    if (site / '.git').exists() or site == Path(__file__).resolve().parents[1]:
        raise ValueError('Artwork cleanup requires a separate generated site directory')
    retired = json.loads(Path(retired_originals).read_text(encoding='utf-8'))
    if not isinstance(retired, dict) or any(not re.fullmatch('[a-f0-9]{64}', v) for v in retired.values()):
        raise ValueError('Invalid approved historical artwork hashes')
    candidates = set(archive_originals) | retired.keys()
    variant_ids = set(archive_variant_ids)
    if any(not ORIGINAL.fullmatch(p) for p in candidates) or any(not re.fullmatch('[a-f0-9]{24}', x) for x in variant_ids):
        raise ValueError('Invalid archive artwork path or optimizer ID')

    files = list(content_files(site))
    original_hashes = {}
    hash_mismatches = []
    for relative in sorted(candidates):
        path = safe_stage_file(site, relative)
        if not path.is_file():
            if relative in retired:
                variant_ids.add(retired[relative][:24])
            continue
        digest = file_sha(path)
        if relative in retired and digest != retired[relative]:
            hash_mismatches.append(relative)
            continue
        original_hashes[relative] = digest[:24]
    variant_ids.update(original_hashes.values())

    protected_names = set()
    protected_ids = set()
    names = {Path(relative).name for relative in original_hashes}
    # Ordinary names, including bare relative references, are tokenized once per
    # document. Test any exceptional names (e.g. spaces) against the literal text.
    special_names = [name for name in names if not BASENAME.fullmatch(name)]
    for path in files:
        relative = path.relative_to(site).as_posix()
        if relative in INVENTORIES or path.suffix.lower() in NON_TEXT_SUFFIXES:
            continue
        text = normalize(path.read_text(encoding='utf-8', errors='replace'))
        if relative.startswith('audits/') and path.suffix == '.md':
            # Audit notes record the original Git pathname in inline code. That
            # historical fact consumes no image; Markdown links and embeds do.
            text = re.sub(r'`assets/events/[^`\n]+`', '', text)
        protected_names.update(names.intersection(BASENAME.findall(text)))
        protected_names.update(name for name in special_names if name in text)
        protected_ids.update(variant_ids.intersection(DIGEST.findall(text)))
    for relative, content_id in original_hashes.items():
        if Path(relative).name in protected_names:
            protected_ids.add(content_id)

    remove_originals = [safe_stage_file(site, rel) for rel, content_id in original_hashes.items()
                        if content_id not in protected_ids]
    remove_ids = variant_ids - protected_ids
    # An independently owned source (artist photo, game card, etc.) can have the
    # same bytes. Preserve its responsive family even if it uses the raw source.
    candidate_paths = {site / relative for relative in original_hashes}
    if remove_ids:
        for path in files:
            if path in candidate_paths or path.is_relative_to(site / 'assets/optimized'):
                continue
            if path.suffix.lower() in IMAGE_SUFFIXES:
                remove_ids.discard(file_sha(path)[:24])
    remove_variants = [path for path in files if path.parent == site / 'assets/optimized'
                       and (match := VARIANT.fullmatch(path.name)) and match[1] in remove_ids]
    manifest_path = safe_stage_file(site, 'assets/optimized/manifest.json')
    updated_manifest = None
    if manifest_path.is_file():
        manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
        retained = [row for row in manifest['images'] if row['id'] not in remove_ids]
        if len(retained) != len(manifest['images']):
            # Other optimizer counts describe jobs and source URLs processed;
            # this count describes the set of IDs actually present in the index.
            manifest.update(images=retained, uniqueOptimizedImageCount=len(retained))
            updated_manifest = json.dumps(manifest, indent=2, sort_keys=True) + '\n'
    result = {
        'originalsRemoved': len(remove_originals), 'originalBytesRemoved': sum(p.stat().st_size for p in remove_originals),
        'variantsRemoved': len(remove_variants), 'variantBytesRemoved': sum(p.stat().st_size for p in remove_variants),
        'historicalHashMismatches': hash_mismatches,
    }
    if updated_manifest is not None:
        manifest_path.write_text(updated_manifest, encoding='utf-8')
    for path in remove_originals + remove_variants:
        path.unlink()
    return result
