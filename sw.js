/* Lyamii service worker: makes the site installable and keeps pages you have opened available offline.
   After changing this file, raise VERSION by one so every visitor gets the new version. */
var VERSION = "v85";
var CORE = "lyamii-core-" + VERSION;
var PAGES = "lyamii-pages";
var ASSETS = "lyamii-assets-" + VERSION;
var IMAGES = "lyamii-images-" + VERSION;
var LIMITS = {};
LIMITS[PAGES] = 40;
LIMITS[IMAGES] = 120;

/* Saved during install, so the offline page always works. */
var CORE_FILES = [
  "/offline",
  "/trip-pass",
  "/images/logo.png",
  "/images/icons/icon-192.png",
  "/manifest.webmanifest"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) { return c.addAll(CORE_FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  var keep = [CORE, PAGES, ASSETS, IMAGES, "lyamii-pass"];
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k.indexOf("lyamii-") === 0 && keep.indexOf(k) < 0) { return caches.delete(k); } }));
  }).then(function () {
    /* ask for the page while this worker is still starting, instead of afterwards */
    return self.registration.navigationPreload ? self.registration.navigationPreload.enable().catch(function () {}) : null;
  }).then(function () { return self.clients.claim(); }));
});

function trim(name) {
  var max = LIMITS[name];
  if (!max) { return; }
  caches.open(name).then(function (c) {
    c.keys().then(function (keys) {
      if (keys.length > max) { c.delete(keys[0]).then(function () { trim(name); }); }
    });
  });
}

function save(name, req, res) {
  if (!res || !res.ok || res.type !== "basic") { return; }
  var copy = res.clone();
  caches.open(name).then(function (c) { c.put(req, copy).then(function () { trim(name); }); });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") { return; }
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) { return; }              /* Google, WhatsApp, fonts: browser handles them */
  var p = url.pathname;
  if (p.indexOf("/api/") === 0 || p.indexOf("/private/") === 0) { return; }   /* forms, sign-in, translation: always live */
  if (/\.pdf$/i.test(p)) { return; }                                  /* comics are large: never stored */
  if (p === "/sw.js") { return; }

  /* Pages: the internet first, so visitors see the latest version. Offline: the saved copy.
     On a very slow connection a page seen before is shown from its saved copy after four seconds. */
  if (req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") > -1) {
    var net = Promise.resolve(req.mode === "navigate" ? e.preloadResponse : null).then(function (early) { return early || fetch(req); }).then(function (res) {
      save(PAGES, new Request(url.origin + p), res);
      return res;
    });
    var late = new Promise(function (ok) {
      if (req.mode !== "navigate") { return; }
      setTimeout(function () {
        caches.open(PAGES).then(function (c) { return c.match(new Request(url.origin + p)); }).then(function (hit) { if (hit) { ok(hit); } });
      }, 4000);
    });
    e.waitUntil(net.catch(function () {}));
    e.respondWith(
      Promise.race([net, late]).catch(function () {
        return caches.match(new Request(url.origin + p), { ignoreSearch: true }).then(function (hit) {
          if (hit) { return hit; }
          if (p === "/" ) { return caches.match(new Request(url.origin + "/")).then(function (h) { return h || caches.match("/offline"); }); }
          return caches.match("/offline");
        });
      })
    );
    return;
  }

  /* Photos: use the saved copy if there is one; otherwise download and save it. */
  if (/\.(jpe?g|png|webp|gif|svg|ico)$/i.test(p)) {
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) { save(IMAGES, req, res); return res; });
    }));
    return;
  }

  /* The settings file switches the seasonal decorations on and off, so always ask the server for the latest one. */
  if (p === "/site-config.js") {
    e.respondWith(fetch(req, { cache: "no-cache" }).then(function (res) { save(ASSETS, req, res); return res; }).catch(function () { return caches.match(req).then(function (hit) { return hit || Response.error(); }); }));
    return;
  }

  /* Styles, scripts and data: show the saved copy straight away and refresh it in the background. */
  if (/\.(css|js|json|webmanifest|woff2?)$/i.test(p)) {
    e.respondWith(caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) { save(ASSETS, req, res); return res; }).catch(function () { return hit; });
      return hit || net;
    }));
  }
});
