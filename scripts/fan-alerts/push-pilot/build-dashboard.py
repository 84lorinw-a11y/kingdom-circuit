"""Build a single Worker for the Cloudflare dashboard, including the public assets."""
import base64
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parent
esbuild, destination = sys.argv[1:]
public = root / "public"
types = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
         ".css": "text/css; charset=utf-8", ".webmanifest": "application/manifest+json", ".png": "image/png"}
assets = {"/" + path.name: [types[path.suffix], base64.b64encode(path.read_bytes()).decode("ascii")]
          for path in sorted(public.iterdir()) if path.is_file() and path.suffix in types}
unique_assets = []
asset_index = {}
for path, asset in assets.items():
    if asset not in unique_assets:
        unique_assets.append(asset)
    asset_index[path] = unique_assets.index(asset)
headers = dict(line.strip().split(": ", 1) for line in (public / "_headers").read_text().splitlines() if line.startswith(" "))
source = """
const assets = ASSET_DATA, byPath = ASSET_INDEX;
const headers = HEADER_DATA;
const binding = {async fetch(request) {
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed', {status:405,headers});
  const path = new URL(request.url).pathname;
  const item = assets[byPath[path === '/' ? '/index.html' : path]];
  if (!Array.isArray(item)) return new Response('Page not found', {status:404,headers});
  return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(item[1]),c=>c.charCodeAt(0)), {
    headers: {...headers, 'Content-Type':item[0]}
  });
}};
export default {fetch(req,env,ctx) { return worker.fetch(req,{...env, ASSETS:binding},ctx); },
                scheduled:worker.scheduled};
"""
with tempfile.TemporaryDirectory() as directory:
    # Delta-encode the fixed-width ZIP table losslessly to keep the complete dashboard bundle small.
    # The application and its binary-search lookup consume the identical original string.
    zip_table = re.search(r'export const entries = "(\d+)";', (root / "zip-centers.mjs").read_text()).group(1)
    deltas = bytearray()
    previous = [0, 0, 0]
    for offset in range(0, len(zip_table), 19):
        record = zip_table[offset:offset+19]
        for i, value in enumerate((int(record[:5]), int(record[5:12]), int(record[12:19]))):
            delta = value - previous[i]
            previous[i] = value
            number = 2 * delta if delta >= 0 else -2 * delta - 1
            while number >= 128:
                deltas.append(128 + number % 128)
                number //= 128
            deltas.append(number)
    encoded = base64.b64encode(deltas).decode("ascii")
    table_module = Path(directory) / "zip-packed.mjs"
    table_module.write_text("""
function unpack(data) {
  const bytes=atob(data), values=[0,0,0], out=[];
  let pos=0;
  while(pos<bytes.length) for(let i=0;i<3;i++){
    let n=0, multiplier=1, b;
    do {b=bytes.charCodeAt(pos++); n+=(b&127)*multiplier; multiplier*=128;} while(b&128);
    values[i]+=(n%2 ? -(n+1)/2 : n/2);
    out.push(String(values[i]).padStart(i===0 ? 5 : 7,'0'));
  }
  return out.join('');
}
export const entries=unpack(""" + json.dumps(encoded) + ");")
    entry = Path(directory) / "dashboard.mjs"
    for filename in ["index.mjs","server.mjs","catalog.mjs","catalog-source.mjs","web-push.mjs","push-schema.mjs","catalog-seed.json"]:
        content=(root / filename).read_bytes()
        if filename == "catalog-source.mjs":
            content=content.replace(b"./zip-centers.mjs",b"./zip-packed.mjs")
        (Path(directory) / filename).write_bytes(content)
    entry.write_text("import worker from './index.mjs';\n" +
                     source.replace("ASSET_DATA", json.dumps(unique_assets)).replace("ASSET_INDEX",json.dumps(asset_index)).replace("HEADER_DATA", json.dumps(headers)))
    subprocess.run([esbuild, str(entry), "--bundle", "--format=esm", "--target=es2022",
                    "--platform=browser", "--minify", "--legal-comments=none", "--outfile=" + destination], check=True)
