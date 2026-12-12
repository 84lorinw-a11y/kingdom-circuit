"""Regenerate the pinned public U.S. Census ZCTA internal-point lookup (one compact JS string)."""
import csv
import hashlib
import io
from pathlib import Path
import urllib.request
import zipfile

SOURCE = 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer/2025_Gaz_zcta_national.zip'
OUTPUT = Path(__file__).with_name('zip-centers.mjs')


def build():
    with urllib.request.urlopen(SOURCE, timeout=30) as response:
        archive = response.read(2_000_000)
    if hashlib.sha256(archive).hexdigest() != '51516a4283bab5cd2376eec75609ddc4b363a18297e8adeeaac7b03cf7c84dbe':
        raise ValueError('Census archive changed. Review it before replacing the lookup.')
    with zipfile.ZipFile(io.BytesIO(archive)) as package:
        with package.open('2025_Gaz_zcta_national.txt') as data:
            rows = csv.DictReader(io.TextIOWrapper(data, encoding='utf-8-sig'), delimiter='|')
            records = {}
            for row in rows:
                code = row['GEOID']
                if len(code) != 5 or not code.isdigit() or code in records:
                    raise ValueError(f'Invalid or duplicated ZIP {code!r}')
                lat = round((90 + float(row['INTPTLAT'])) * 10000)
                lon = round((180 + float(row['INTPTLONG'])) * 10000)
                records[code] = f'{code}{lat:07d}{lon:07d}'
    if len(records) < 33000 or any(len(rec) != 19 for rec in records.values()):
        raise ValueError('Unexpected ZIP table coverage or format')
    packed = ''.join(records[k] for k in sorted(records))
    OUTPUT.write_text('// Generated from U.S. Census 2025 Gazetteer ZCTA internal points.\n'
                      f'// Source: {SOURCE}\n// Source ZIP SHA-256: {hashlib.sha256(archive).hexdigest()}\n'
                      f'export const entries = "{packed}";\n')
    print(f'{len(records):,} ZCTAs, {OUTPUT.stat().st_size:,} bytes')


if __name__ == '__main__':
    build()
