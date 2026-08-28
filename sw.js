/* sw.js — offline support.
   The shell and the six data files are precached, so the library opens with no
   network. Module Markdown is cached as you read it, and the emergency
   directory is deliberately part of the precache: it is the one page that must
   work on a dead connection.

   Caching strategy, and why:
     documents      network first  — a redeploy is picked up immediately
     css + js       network first  — keeps the shell internally consistent,
                                     with a 2.5s timeout so offline stays fast
     content + data cache first    — the bulk of the bytes, rarely changed,
                                     refreshed quietly in the background */

var VERSION = 'loa-v3';
var SCOPE = self.registration ? new URL(self.registration.scope).pathname : '/';

function scoped(path) { return SCOPE + path; }

var PRECACHE = [
  '',
  'index.html',
  'manifest.webmanifest',
  'assets/icon.svg',
  'assets/css/styles.css',
  'assets/js/markdown.js',
  'assets/js/store.js',
  'assets/js/data.js',
  'assets/js/ui.js',
  'assets/js/app.js',
  'data/curriculum.json',
  'data/glossary.json',
  'data/selfcheck.json',
  'data/templates.json',
  'data/checklists.json',
  'data/reading.json',
  'data/emergency.json'
].map(scoped);

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION)
      .then(function (cache) {
        // Individual failures must not abort the whole install.
        return Promise.all(PRECACHE.map(function (url) {
          return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (k) {
          return k === VERSION ? null : caches.delete(k);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // never touch third parties

  var isContent = /\/(content|data)\//.test(url.pathname);
  var isAsset = /\/(assets)\//.test(url.pathname) || /\.(css|js|svg|webmanifest)$/.test(url.pathname);
  var isDoc = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') > -1;

  // Documents: network first so a redeploy is picked up, cache as the fallback.
  if (isDoc) {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(scoped('index.html'), copy); });
          return res;
        })
        .catch(function () {
          return caches.match(scoped('index.html')) || caches.match(scoped(''));
        })
    );
    return;
  }

  // Code and styles: network first, with a short timeout and a cache fallback.
  //
  // Stale-while-revalidate is wrong for the app shell. index.html is served
  // network first, so it can reference a newer app than the CSS/JS sitting in
  // the cache, and the reader ends up running mismatched versions for a whole
  // session. These files are small (about 150 KB in total), so fetching them
  // first costs little and removes that class of bug. Offline still works,
  // because the cache answers as soon as the network fails or is too slow.
  if (isAsset) {
    event.respondWith(
      new Promise(function (resolve) {
        var settled = false;
        var timer = setTimeout(function () {
          if (settled) return;
          caches.match(req).then(function (hit) {
            if (hit && !settled) { settled = true; resolve(hit); }
          });
        }, 2500);

        fetch(req).then(function (res) {
          clearTimeout(timer);
          if (settled) {
            if (res && res.ok) {
              var late = res.clone();
              caches.open(VERSION).then(function (c) { c.put(req, late); });
            }
            return;
          }
          settled = true;
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(VERSION).then(function (c) { c.put(req, copy); });
          }
          resolve(res);
        }).catch(function () {
          clearTimeout(timer);
          if (settled) return;
          caches.match(req).then(function (hit) {
            settled = true;
            resolve(hit || Response.error());
          });
        });
      })
    );
    return;
  }

  // Curriculum, module text and the reference layers: cache first, refreshed in
  // the background. This is the bulk of the bytes, it changes only on a deploy,
  // and serving it instantly is what makes the library feel local.
  if (isContent) {
    event.respondWith(
      caches.match(req).then(function (hit) {
        var network = fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(VERSION).then(function (c) { c.put(req, copy); });
          }
          return res;
        }).catch(function () { return hit; });
        return hit || network;
      })
    );
  }
});
