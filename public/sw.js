// Kitchen Wiki offline support: keeps the app and the pages you have opened, so they open without signal.
// Lists and plan data are NOT cached here; the app keeps its own copy and a queue of waiting changes.
const CACHE = 'kw-shell-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()))
})

const keep = async (req, res) => {
  // only real same-site answers; never a login redirect page
  if (res.ok && res.type === 'basic' && !res.redirected) (await caches.open(CACHE)).put(req, res.clone())
  return res
}

self.addEventListener('fetch', e => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return

  // Hashed build files never change: cache first.
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/zxing/')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => keep(req, res))))
    return
  }
  // Pages and everything else: try the network so a new deploy shows up, fall back to the saved copy.
  e.respondWith(fetch(req).then(res => keep(req, res)).catch(async () => (await caches.match(req)) || (req.mode === 'navigate' ? (await caches.match('/list/')) || Response.error() : Response.error())))
})
