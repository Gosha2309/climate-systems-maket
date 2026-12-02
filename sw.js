// Every file of the mockup is cached on the first visit; afterwards it opens with no internet.
const CACHE = 'cs-94bb18d1f4';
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
  "img/icon.png",
  "img/logo-white.svg",
  "img/logo.svg",
  "img/mark.svg",
  "img/novus.webp",
  "img/office.webp",
  "img/retroville.webp",
  "img/seminar.webp",
  "img/sto.webp",
  "img/verywell.webp",
  "img/warehouse.webp",
  "img/whitelines.webp",
  "index.html",
  "manifest.json",
  "object.html",
  "objects.html",
  "style.css",
  "vendor/ScrollTrigger.min.js",
  "vendor/gsap.min.js"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
