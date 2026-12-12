"""Build a single Worker for the Cloudflare dashboard, including the public assets."""
import base64
import json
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
headers = dict(line.strip().split(": ", 1) for line in (public / "_headers").read_text().splitlines() if line.startswith(" "))
source = """
const assets = ASSET_DATA;
const headers = HEADER_DATA;
const binding = {async fetch(request) {
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed', {status:405,headers});
  const path = new URL(request.url).pathname;
  const item = assets[path === '/' ? '/index.html' : path];
  if (!Array.isArray(item)) return new Response('Page not found', {status:404,headers});
  return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(item[1]),c=>c.charCodeAt(0)), {
    headers: {...headers, 'Content-Type':item[0]}
  });
}};
export default {fetch(req,env,ctx) { return worker.fetch(req,{...env, ASSETS:binding},ctx); },
                scheduled:worker.scheduled};
"""
with tempfile.TemporaryDirectory() as directory:
    entry = Path(directory) / "dashboard.mjs"
    entry.write_text("import worker from " + json.dumps(str(root / "index.mjs")) + ";\n" +
                     source.replace("ASSET_DATA", json.dumps(assets)).replace("HEADER_DATA", json.dumps(headers)))
    subprocess.run([esbuild, str(entry), "--bundle", "--format=esm", "--target=es2022",
                    "--platform=browser", "--minify", "--legal-comments=none", "--outfile=" + destination], check=True)
