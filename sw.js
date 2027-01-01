/* شاليمو — service worker
   Precaches the whole app shell so the menu works with no network at all.
   Bump BUILD on every deploy: it names the cache, so a new build replaces the old one. */
const BUILD = '2026-12-07T12-47-r16';
const CACHE = 'chalumieau-' + BUILD;

const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data/menu.json',
  './manifest.webmanifest',
  './fonts/cairo-400-arabic.woff2',
  './fonts/cairo-400-latin.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon-180.png',
  './icons/favicon-32.png',
  './brand/chalumieau-logo.png'
];

const OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
  '<title>شاليمو | المنيو</title><style>' +
  'html,body{margin:0;height:100%}' +
  'body{display:grid;place-items:center;padding:28px;text-align:center;' +
  'font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:#2E2724;' +
  'background:radial-gradient(120% 90% at 82% 8%,rgba(254,209,91,.55) 0,rgba(254,209,91,0) 58%),' +
  'radial-gradient(90% 80% at 12% 18%,rgba(9,190,134,.20) 0,rgba(9,190,134,0) 60%),' +
  'linear-gradient(168deg,#FFFCF3 0,#FBF1FB 58%,#F3FBF7 100%)}' +
  '.n{font-size:2.6rem;font-weight:900;color:#0B6E51;letter-spacing:-1.5px;margin:0}' +
  '.l{font-size:.7rem;font-weight:700;letter-spacing:.3em;color:#A29546;margin:6px 0 0}' +
  '.t{font-size:1rem;font-weight:800;margin:22px 0 0;color:#6C615F}' +
  '.s{font-size:.86rem;font-weight:600;margin:6px 0 0;color:#8F8691}' +
  '.b{display:inline-block;margin-top:22px;padding:10px 20px;border-radius:999px;' +
  'background:#0B6E51;color:#fff;font:inherit;font-weight:800;text-decoration:none}' +
  '</style></head><body><div>' +
  '<p class="n">شاليمو</p><p class="l">CHALUMIEAU</p>' +
  '<p class="t">المنيو مش محمّل على الجهاز ده لسه</p>' +
  '<p class="s">افتح الصفحة مرة واحدة وانت متصل بالإنترنت، وبعدها هتشتغل من غير نت خالص.</p>' +
  '<a class="b" href="./">جرّب تاني</a>' +
  '</div></body></html>';

/* Pages redirects /index.html to /. A redirected response cannot answer a navigation,
   so every cached copy is rebuilt as a plain 200 response. */
async function clean(res) {
  if (!res.redirected) return res;
  return new Response(await res.blob(), {
    status: 200, statusText: 'OK', headers: res.headers
  });
}

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE);
    await Promise.all(ASSETS.map(async function (u) {
      const res = await fetch(new Request(u, { cache: 'reload' }));
      if (!res.ok) throw new Error('precache failed: ' + u + ' ' + res.status);
      await cache.put(u, await clean(res));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.filter(function (k) {
      return k !== CACHE;
    }).map(function (k) {
      return caches.delete(k);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith((async function () {
      const cache = await caches.open(CACHE);
      const shell = (await cache.match('./index.html')) || (await cache.match('./'));
      if (shell) return shell;
      try {
        return await fetch(req);
      } catch (e) {
        return new Response(OFFLINE_HTML, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      }
    })());
    return;
  }

  event.respondWith((async function () {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.status === 200 && res.type === 'basic') {
        cache.put(req, res.clone());
      }
      return res;
    } catch (e) {
      const shell = await cache.match('./index.html');
      if (shell && req.destination === 'document') return shell;
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});

