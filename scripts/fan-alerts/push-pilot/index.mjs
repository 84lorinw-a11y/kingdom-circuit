import {routeCatalog, refreshCatalog} from './catalog.mjs';
import {routePush, notifyMatches, ensurePushSchema, cleanPushState} from './server.mjs';

const errorResponse = (message, status) => Response.json({ok:false, error:message}, {
  status, headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (request.method !== 'GET' && request.headers.has('Origin') &&
        request.headers.get('Origin') !== url.origin) return errorResponse('Use the My Shows pilot.', 403);
    try {
      return await routeCatalog(request, env) || await routePush(request, env) || errorResponse('Page not found.', 404);
    } catch {
      return errorResponse('My Shows is temporarily unavailable. Please try again.', 503);
    }
  },
  async scheduled(_event, env, ctx) {
    ctx.waitUntil((async () => {
      await refreshCatalog(env, notifyMatches, undefined, ensurePushSchema);
      await cleanPushState(env);
    })());
  }
};
