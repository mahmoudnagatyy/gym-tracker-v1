// Keeps the app opening with no signal. The code comes from the network first, so an update shows at once when there is
// a connection; pictures and fonts never change under one name, so they come from the phone. Only this app's own files:
// never space_gym/ and never the Google Sheet link.
const CACHE = 'axis-v3';
const CODE = ['./', 'index.html', 'coach.html', 'app.css', 'starter.js', 'core.js', 'share.js', 'media.js', 'zip.js', 'vault.js', 'fx.js', 'app.js', 'screens.js', 'pages.js', 'plan.js', 'strap.js', 'train.js', 'form.js', 'swap.js', 'sides.js', 'undo.js', 'log.js', 'report.js', 'voice.js', 'cloud.js', 'link.js', 'boot.js', 'manifest.webmanifest', 'coach.webmanifest', 'icon-180.png'];
const PARTS = 'Chest Back Upper-Back Shoulders Biceps Triceps Forearms Quads Core Glutes Hamstrings Calves'.split(' '), DAYS = 'push pull legs chest-back shoulders-arms'.split(' ');
const PICS = [...PARTS.map(p => `img/gold/${p}.webp`), ...DAYS.map(d => `hero/gold-${d}.webp`)];
const at = f => new URL(f, self.registration.scope).pathname, OWN = new Set(CODE.map(at)), DIRS = ['img/', 'hero/', 'fonts/'].map(at);
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => { await c.addAll(CODE.map(f => new Request(f, { cache: 'no-cache' }))); await Promise.all(PICS.map(p => c.add(p).catch(() => {}))); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('axis-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// The page names its palette, so the pictures of the one in use are here before the signal goes.
self.addEventListener('message', e => { const p = e.data && e.data.palette; if (/^[a-z]+$/.test(p || '')) e.waitUntil(caches.open(CACHE).then(c => Promise.all([...PARTS.map(x => `img/${p}/${x}.webp`), ...DAYS.map(x => `hero/${p}-${x}.webp`)].map(async f => { if (!(await c.match(f))) await c.add(f).catch(() => {}); })))); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const pic = DIRS.some(d => u.pathname.startsWith(d)); if (!pic && !OWN.has(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = u.origin + u.pathname, saved = await c.match(key);
    const net = () => fetch(pic ? e.request : new Request(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' })).then(r => { if (r.ok && r.status === 200) c.put(key, r.clone()); return r; });
    if (pic) return saved || net(); if (!saved) return net(); const n = net(); n.catch(() => {});
    return Promise.race([n.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 2500))]);
  })());
});
