// Every file of the mockup is cached on the first visit; online it always loads the newest version, offline the saved one.
const CACHE = 'cs-040094085d';
const FILES = [
  "./",
  "app.js",
  "brand-icons.css",
  "brand-icons.js",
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
  "idea-1.html",
  "idea-10.html",
  "idea-11.html",
  "idea-12.html",
  "idea-13.html",
  "idea-14.html",
  "idea-15.html",
  "idea-16.html",
  "idea-2.html",
  "idea-3.html",
  "idea-4.html",
  "idea-5.html",
  "idea-6.html",
  "idea-7.html",
  "idea-8.html",
  "idea-9.html",
  "idea.css",
  "ideas.html",
  "img/ahu.webp",
  "img/atb.webp",
  "img/award.webp",
  "img/bb-icons.webp",
  "img/bb-icons2.webp",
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
  "img/wl-night.webp",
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
