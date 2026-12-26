/* Wisdawn's service worker.
   1. Works without a connection: pages you have opened, the app's code and pictures are kept on the device, so
      Wisdawn still opens and your lessons still run with no internet. Pages always come from the network first
      (so you never see an old version while online) and from the device only when the network is gone.
   Calls to the Wisdawn cloud (/sb/) are never touched.
   2. Shows notifications while Wisdawn is closed (new messages, calls). Notifications never contain message text:
      chats are end-to-end encrypted. Nothing private is cached: no API answers, no chats, no account data. */
const VERSION = "wisdawn-v4";
const PAGES = `${VERSION}-pages`;
const FILES = `${VERSION}-files`;
const OFFLINE_HTML = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wisdawn</title><body style="margin:0;display:grid;place-items:center;min-height:100vh;font-family:system-ui,sans-serif;background:#0a0f3d;color:#fff;text-align:center"><div><h1 style="margin:0 0 8px">You're offline</h1><p style="opacity:.75;margin:0 0 18px">This page hasn't been opened on this device yet. Pages you've visited still work.</p><a href="/home" style="color:#9fd8ff;font-weight:700">Open Home</a></div></body>`;

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(PAGES).then((c) => c.addAll(["/home"]).catch(() => {})));
});
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("wisdawn-") && !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache live data, sign-in or private files.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth") || url.pathname.startsWith("/sb/") || req.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  // The app's code and fonts never change once published (their names carry a fingerprint): device first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/ocr/") || /\.(woff2?|ttf)$/.test(url.pathname)) {
    e.respondWith(
      caches.open(FILES).then((c) =>
        c.match(req).then(
          (hit) =>
            hit ||
            fetch(req).then((res) => {
              if (res.ok) c.put(req, res.clone());
              return res;
            }),
        ),
      ),
    );
    return;
  }

  // Pictures and sounds: show the kept copy at once and refresh it in the background.
  if (/\.(png|jpe?g|webp|avif|svg|gif|ico|mp3|ogg|wav|json)$/.test(url.pathname)) {
    e.respondWith(
      caches.open(FILES).then((c) =>
        c.match(req).then((hit) => {
          const fresh = fetch(req)
            .then((res) => {
              if (res.ok) c.put(req, res.clone());
              return res;
            })
            .catch(() => hit);
          return hit || fresh;
        }),
      ),
    );
    return;
  }

  // Pages: the network first (never an old page while online), the kept copy when offline.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches
            .open(PAGES)
            .then((c) => c.match(req, { ignoreSearch: true }))
            .then((hit) => hit || new Response(OFFLINE_HTML, { headers: { "content-type": "text/html; charset=utf-8" } })),
        ),
    );
  }
});
self.addEventListener("push", (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {}
  e.waitUntil(
    self.registration.showNotification(d.title || "Wisdawn", {
      body: d.body || "",
      icon: "/icon.svg",
      badge: "/icon.svg",
      tag: d.tag || "wisdawn",
      renotify: Boolean(d.renotify),
      requireInteraction: d.tag === "call",
      data: { url: d.url || "/" },
    }),
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) if (c.url.startsWith(self.location.origin) && "focus" in c) return c.navigate(url).then((w) => (w || c).focus());
      return self.clients.openWindow(url);
    }),
  );
});
