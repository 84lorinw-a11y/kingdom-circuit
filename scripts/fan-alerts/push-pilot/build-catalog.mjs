import { writeFile } from 'node:fs/promises';
import { loadRelease, verifiedRelease } from './catalog-source.mjs';

const id = await verifiedRelease();
const catalog = await loadRelease(id);
if (id !== await verifiedRelease()) throw Error('Publication changed while assembling the pilot roster');
await writeFile(new URL('./catalog-seed.json', import.meta.url), JSON.stringify(catalog));
console.log('Published source', catalog.releaseId, catalog.day, catalog.artists.length, 'artists and', catalog.shows.length, 'eligible public shows');
