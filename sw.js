/* Dimau service worker (Workbox 7). Copy into any Dimau app; change APP and PRECACHE only.
   Behaviour: the page itself is network-first (so a new release reaches returning visitors on
   the next open — the old FHTB "stuck on the old version" problem cannot happen), everything
   else is served from cache while refreshing in the background, and the app opens offline. */
importScripts('https://cdn.jsdelivr.net/npm/workbox-sw@7/build/workbox-sw.js');

const APP = 'dimau-ventures';
const VERSION = '2026-12-23-offline-styles';            // bump on every release — this is what tells returning phones a new version exists
const PRECACHE = ['/dimau-pwa.js', '/dimau-deck.js?v=20261223-deck33'];   // the page itself is NOT precached: precache would serve a stale copy before the network-first route ever runs

workbox.setConfig({ debug: false });
workbox.core.setCacheNameDetails({ prefix: APP, suffix: VERSION });

// Precache the app shell so it opens offline.
workbox.precaching.precacheAndRoute(PRECACHE.map(url => ({ url, revision: VERSION })));
workbox.precaching.cleanupOutdatedCaches();

// Pages: network first (fresh release wins), cache if offline.
workbox.routing.registerRoute(
  ({ request }) => request.mode === 'navigate',
  new workbox.strategies.NetworkFirst({ cacheName: APP + '-pages', networkTimeoutSeconds: 4 })
);

// The site's own scripts and styles: network first, saved copy when offline.
workbox.routing.registerRoute(
  ({ url, request }) => url.origin === self.location.origin && (request.destination === 'script' || request.destination === 'style'),
  new workbox.strategies.NetworkFirst({
    cacheName: APP + '-code',
    networkTimeoutSeconds: 4,
    plugins: [new workbox.expiration.ExpirationPlugin({ maxEntries: 80 }), new workbox.cacheableResponse.CacheableResponsePlugin({ statuses: [200] })]
  })
);

// Shared Dimau widgets + CDN libraries: serve cached copy, refresh in the background.
workbox.routing.registerRoute(
  ({ url }) => /cdn\.jsdelivr\.net|unpkg\.com|fonts\.(googleapis|gstatic)\.com/.test(url.hostname),
  new workbox.strategies.StaleWhileRevalidate({
    cacheName: APP + '-libs',
    plugins: [new workbox.expiration.ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 30 * 24 * 3600 }), new workbox.cacheableResponse.CacheableResponsePlugin({ statuses: [0, 200] })]
  })
);

// Images and fonts.
workbox.routing.registerRoute(
  ({ request }) => request.destination === 'image' || request.destination === 'font',
  new workbox.strategies.CacheFirst({
    cacheName: APP + '-assets',
    plugins: [new workbox.expiration.ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 60 * 24 * 3600 }), new workbox.cacheableResponse.CacheableResponsePlugin({ statuses: [0, 200] })]
  })
);

// Never cache payments / Supabase calls.
workbox.routing.registerRoute(({ url }) => /supabase\.co|stripe\.com/.test(url.hostname), new workbox.strategies.NetworkOnly());

// The "Reload" button on the update bar sends this.
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
workbox.core.clientsClaim();

// Tells the page which version this service worker is; dimau-pwa.js reports it once a day (app_version).
self.addEventListener('message', e => { if (e.data && e.data.type === 'GET_VERSION' && e.ports && e.ports[0]) e.ports[0].postMessage({ version: String(VERSION) }); });
