// Every file of the mockup is cached on the first visit; online it always loads the newest version, offline the saved one.
const CACHE = 'cs-0c304a4305';
const FILES = [
  "./",
  "app.js",
  "company.html",
  "contacts.html",
  "fonts/fonts.css",
  "fonts/inter-500-cyrillic.woff2",
  "fonts/inter-500-latin.woff2",
  "fonts/inter-600-cyrillic.woff2",
  "fonts/inter-600-latin.woff2",
  "fonts/inter-700-cyrillic.woff2",
  "fonts/inter-700-latin.woff2",
  "fonts/inter-800-cyrillic.woff2",
  "fonts/inter-800-latin.woff2",
  "img/ahu.webp",
  "img/atb.webp",
  "img/award.webp",
  "img/cooling.webp",
  "img/crane.webp",
  "img/edeldorf.webp",
  "img/heatpump.webp",
  "img/icon.png",
  "img/lift.webp",
  "img/logo-dark-bg.svg",
  "img/logo-white.svg",
  "img/logo.svg",
  "img/mark.svg",
  "img/novus.webp",
  "img/office.webp",
  "img/plant-room.webp",
  "img/retroville.webp",
  "img/seminar.webp",
  "img/sto.webp",
  "img/verywell.webp",
  "img/warehouse.webp",
  "img/whitelines.webp",
  "img/wl-cut.webp",
  "img/wl-flows.json",
  "index.html",
  "manifest.json",
  "project.html",
  "projects.html",
  "style.css",
  "vendor/ScrollTrigger.min.js",
  "vendor/gsap.min.js",
  "wl.js"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // online: always the newest version (and refresh the copy); offline: the saved copy
  const net = Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(no, 4000))]);
  e.respondWith(net.then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
