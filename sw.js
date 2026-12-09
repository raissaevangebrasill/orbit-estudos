const prefix = 'orbit:' + self.registration.scope + ':';
const version = prefix + '372a65bd49aa';
const home = new URL('index.html', self.registration.scope).href;
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
  .map(path => new URL(path, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && (url.origin + url.pathname === self.registration.scope || url.origin + url.pathname === home)) {
    event.respondWith(fetch(request).catch(() => caches.open(version).then(cache => cache.match(home))));
  } else if (files.includes(request.url)) {
    event.respondWith(caches.open(version).then(cache => cache.match(request)).then(hit => hit || fetch(request)));
  }
});
