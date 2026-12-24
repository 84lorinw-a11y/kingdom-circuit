import { entries } from './zip-centers.mjs';

const origin = 'https://kingdomcircuit.com';
const inputs = ['/assets/fan-show-catalog.json', '/events.json', '/supplemental-events.json', '/config/artists.json'];
const eventPath = /^\/event\/[a-z0-9-]+\/$/;
const scalar = value => typeof value === 'string' ? value.trim() : '';
const list = value => Array.isArray(value) ? value : [];
const slug = name => scalar(name).toLowerCase().replaceAll('&', ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const privateRule = /\b(private\s+(event|show|booking|retreat)|invite[\s-]*only|invitation[\s-]*only|not\s+open\s+to\s+the\s+public|closed\s+to\s+the\s+public)\b/i;

// ZIP-area representative points. Binary search avoids loading a full nationwide mapping on every signup.
export function lookupZip(zip) {
  if (typeof zip !== 'string' || !/^\d{5}$/.test(zip)) return null;
  let lo = 0, hi = entries.length / 19 - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2), offset = mid * 19;
    const code = entries.slice(offset, offset + 5);
    if (code === zip) return {
      lat: Number(entries.slice(offset + 5, offset + 12)) / 10000 - 90,
      lon: Number(entries.slice(offset + 12, offset + 19)) / 10000 - 180
    };
    if (code < zip) lo = mid + 1;
    else hi = mid - 1;
  }
  return null;
}

function publicListing(row) {
  if (row.private === true || row.isPrivate === true || row.public === false || row.locationUnconfirmed === true) return false;
  if (!['scheduled','rescheduled','sold out','sold_out','sold-out'].includes(scalar(row.status).toLowerCase())) return false;
  return ![row.status, row.admission, row.admissionRestriction, row.title, row.venue, row.ageRestriction, row.publicNotice]
    .some(value => scalar(value).toLowerCase() === 'private' || privateRule.test(scalar(value)));
}

function coordinates(row) {
  const lat = row.latitude ?? row.geo?.latitude, lon = row.longitude ?? row.geo?.longitude;
  if (lat != null && lon != null && lat !== '' && lon !== '' && Number.isFinite(+lat) && Number.isFinite(+lon)
      && Math.abs(+lat) <= 90 && Math.abs(+lon) <= 180 && (+lat !== 0 || +lon !== 0)) return {lat: +lat, lon: +lon};
  if (!['US','USA','United States'].includes(row.country)) return null;
  const zip = /^(\d{5})(?:-\d{4})?$/.exec(scalar(row.postalCode));
  return zip ? lookupZip(zip[1]) : null;
}

function website(value) {
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return '';
    return url.href;
  } catch { return ''; }
}

function ticketIdentity(value) {
  const safe = website(value);
  if (!safe) return '';
  const {hostname,pathname} = new URL(safe), host = hostname.toLowerCase().replace(/^www\./,'');
  if (host === 'bandsintown.com') {
    const match = /^\/e\/(\d+)(?:[-/]|$)/.exec(pathname);
    return match ? `bandsintown:${match[1]}` : '';
  }
  if (['ticketmaster.com','ticketmaster.ca'].includes(host)) {
    const match = /\/event\/([a-z0-9]+)\/?$/i.exec(pathname);
    return match ? `ticketmaster:${match[1].toUpperCase()}` : '';
  }
  if (['eventbrite.com','eventbrite.ca'].includes(host)) {
    const match = /^\/e\/(?:.*-)?(\d{7,})\/?$/.exec(pathname);
    return match ? `eventbrite:${match[1]}` : '';
  }
  return '';
}

function sourceAliases(row, date) {
  const aliases = new Set();
  const sourceIds = [row.id, ...list(row.mergedFromIds), ...list(row.sourceEventIds)];
  const place = `${slug(row.city)}:${slug(row.venue)}`;
  for (const raw of sourceIds) {
    const id = scalar(raw);
    if (/^[a-z][a-z0-9_-]*:[^\s/]{1,240}$/i.test(id)) aliases.add(id);
  }
  for (const raw of [row.id, row.officialUrl, row.ticketUrl, ...list(row.sourceEventIds)]) {
    const id = ticketIdentity(raw) || (/^(bandsintown|ticketmaster|eventbrite):[a-z0-9]+$/i.test(scalar(raw)) ? raw : '');
    if (id && slug(row.city) && slug(row.venue)) aliases.add(`booking:${id}:${date}:${place}`);
  }
  for (const path of list(row.legacyEventPaths)) if (eventPath.test(path)) aliases.add(path);
  return [...aliases];
}

// Only explicit shared identities merge records. Spelling, time or proximity alone cannot establish a duplicate.
function mergeShows(shows) {
  const owners = new Map(), parents = shows.map((_, index) => index);
  function root(index) {
    while (parents[index] !== index) { parents[index] = parents[parents[index]]; index = parents[index]; }
    return index;
  }
  for (const [index, show] of shows.entries()) for (const alias of show.aliases) {
    if (owners.has(alias)) parents[root(index)] = root(owners.get(alias));
    else owners.set(alias, index);
  }
  const groups = new Map();
  for (const [index, show] of shows.entries()) {
    const key = root(index);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(show);
  }
  return [...groups.values()].map(group => {
    const [canonical] = group.sort((a,b) => Number(b.id.startsWith('manual:')) - Number(a.id.startsWith('manual:')) || a.path.localeCompare(b.path));
    return {...canonical, public:group.every(show => show.public),
      aliases:[...new Set(group.flatMap(show => show.aliases))],
      artistPaths:[...new Set(group.flatMap(show => show.artistPaths))]};
  });
}

export function normalizeCatalog(release, catalog, primary, supplemental, roster) {
  if (!catalog?.shows?.length || !Object.keys(catalog.artists || {}).length || catalog.asOf !== release.asOf) throw Error('Published catalog is empty or stale');
  const performers = new Map(), names = new Map();
  for (const artist of roster) if (artist.enabled !== false) names.set(`/artists/${slug(artist.name)}/`, artist.name);
  const artists = Object.entries(catalog.artists).map(([id, paths]) => {
    if (!names.has(id)) throw Error('Published artist has no matching roster name');
    for (const path of paths) {
      if (!performers.has(path)) performers.set(path, []);
      performers.get(path).push(id);
    }
    return {id, name:names.get(id)};
  });
  const metadata = new Map();
  for (const row of [...primary,...supplemental]) {
    if (!metadata.has(row.canonicalPath)) metadata.set(row.canonicalPath, []);
    metadata.get(row.canonicalPath).push(row);
  }
  const shows = catalog.shows.map(card => {
    const rows = metadata.get(card.path) || [];
    if (!eventPath.test(card.path) || !/^\d{4}-\d{2}-\d{2}$/.test(card.date)) throw Error('Invalid public show entry');
    if (!rows.length) throw Error('Published show has no verifiable access metadata');
    const [row] = rows, geo = coordinates(row);
    const show = {id: scalar(row.id) || card.path, path:card.path, title:card.name, date:card.date, end:card.end || card.date,
      venue:card.venue, location:card.location, when:card.when, public:rows.every(publicListing),
      age:scalar(row.ageRestriction) || scalar(row.agePolicy), officialUrl:website(row.ticketUrl) || website(row.officialUrl),
      artistPaths:performers.get(card.path) || [], lat:geo?.lat ?? null, lon:geo?.lon ?? null};
    show.aliases = [...new Set([show.id,card.path,...rows.flatMap(x => sourceAliases(x, card.date))])];
    return show;
  });
  return {releaseId:release.releaseId, day:release.asOf, artists, shows:mergeShows(shows)};
}

async function get(path, marker) {
  const res = await fetch(`${origin}${path}?fan-alerts=${encodeURIComponent(marker)}`, {redirect:'manual',cache:'no-store',headers:{'Cache-Control':'no-cache'}});
  if (!res.ok) throw Error(`Public calendar fetch failed: ${path} (${res.status})`);
  return res;
}

export function pacificDay(time = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(time);
}

const repository = 'https://raw.githubusercontent.com/84lorinw-a11y/kingdom-circuit/main/';
async function receipt(name) {
  const res = await fetch(repository + name + '?kc-push=' + Math.floor(Date.now()/60000),
    {redirect:'manual',cache:'no-store',headers:{'Cache-Control':'no-cache'}});
  if (!res.ok) throw Error('Could not verify publication ' + name);
  return res.json();
}
export async function verifiedRelease() {
  const [publication, deployment] = await Promise.all([receipt('daily-publication-status.json'), receipt('live-deploy-status.json')]);
  const last = publication.latest;
  const stages = ['source_save','build','deployment','live','freshness'];
  if (!last || !/^[a-f0-9]{40}$/.test(last.savedSourceSha) || !/^\d+$/.test(String(last.runId)) ||
      !/^\d+$/.test(String(last.attempt)) || last.catalogDay !== pacificDay() || last.conclusion !== 'success' ||
      deployment.conclusion !== 'success' || String(deployment.run_id) !== String(last.runId) ||
      !stages.every(stage => last.stages?.[stage] === 'success' && deployment.stages?.[stage] === 'success')) {
    throw Error('Waiting for a verified current publication');
  }
  return last.savedSourceSha + '-' + last.runId + '-' + last.attempt;
}

export async function loadRelease(expected) {
  const manifest = async () => (await get('/publication-manifest.json', crypto.randomUUID())).json();
  const release = await manifest();
  if (!/^[a-f0-9]{40}-\d+-\d+$/.test(release.releaseId) || (expected && expected !== release.releaseId)) throw Error('Invalid or superseded publication receipt');
  const resources = await Promise.all(inputs.map(async path => {
    const bytes = await (await get(path, release.releaseId)).arrayBuffer(), item = release.files[path];
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)), n => n.toString(16).padStart(2,'0')).join('');
    if (item?.size !== bytes.byteLength || item.sha256 !== digest) throw Error(`Catalog changed during receipt verification: ${path}`);
    return JSON.parse(new TextDecoder().decode(bytes));
  }));
  const current = await manifest();
  if (release.releaseId !== current.releaseId) throw Error('New release published during sync');
  const result = normalizeCatalog(release,...resources);
  // Neither the deployed seed nor the database may contain details of nonpublic bookings.
  result.shows = result.shows.filter(s => s.public && s.artistPaths.length && s.lat !== null && s.lon !== null)
    .map(({officialUrl,public:access,...show}) => show);
  return result;
}
