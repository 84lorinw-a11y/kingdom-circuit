// Output is read by trigger.py from a private pipe. Log only aggregate coverage.
import { loadRelease } from '../catalog.mjs';
const snapshot = await loadRelease();
if (snapshot.releaseId !== process.argv[2]) throw Error('A newer publication superseded this alert snapshot');
console.error('Alert catalog:', snapshot.artists.length, 'artists;', snapshot.shows.length, 'shows;',
  snapshot.shows.filter(s => s.public && s.lat !== null && s.artistPaths.length).length,
  'with a matched artist, public booking and usable location.');
process.stdout.write(JSON.stringify(snapshot));
