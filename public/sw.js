// Offline app shell for the fixture screens. Never caches /api/* or participant pages (/p/*).
// Push handlers live at the bottom.
const CACHE = "vitals-shell-v4";
const OFFLINE = "/offline";
const PAGES = ["/", "/demo", "/demo/experiment", "/demo/coach", "/demo/doctor", "/room", "/waveform", "/link", OFFLINE];
const EXTRAS = ["/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icon.png", "/apple-icon.png"];
const ASSET_RE = /\/_next\/static\/[^"'\\\s)<>]+/g;

async function precache() {
  const cache = await caches.open(CACHE);
  const assets = new Set(EXTRAS);
  for (const page of PAGES) {
    try {
      const res = await fetch(page, { cache: "no-store" });
      if (!res.ok) continue;
      const html = await res.clone().text();
      await cache.put(page, res);
      for (const url of html.match(ASSET_RE) ?? []) assets.add(url);
    } catch {
      // A page that fails to load is skipped. The rest of the shell still installs.
    }
  }
  const fonts = new Set();
  await Promise.all(
    [...assets].map(async (url) => {
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        if (url.includes(".css")) for (const font of (await res.clone().text()).match(ASSET_RE) ?? []) fonts.add(font);
        await cache.put(url, res);
      } catch {}
    }),
  );
  await Promise.all(
    [...fonts].map(async (url) => {
      try {
        const res = await fetch(url);
        if (res.ok) await cache.put(url, res);
      } catch {}
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // A participant page is never stored. Offline it gets the designed offline page instead of a browser error.
  if (url.pathname.startsWith("/p/") && request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE).then((hit) => hit ?? Response.error())));
    return;
  }
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/p/") || url.pathname.startsWith("/admin/")) return;

  // Hashed build assets never change, so the cache answers first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ??
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  // Route data requests go to the network only. Offline they fail and the app falls back to a full page load.
  if (request.headers.get("rsc") || url.searchParams.has("_rsc")) return;

  // Pages: network first so a deploy shows at once, cache when offline.
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok && PAGES.includes(url.pathname)) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(url.pathname, copy));
        }
        return res;
      })
      .catch(() =>
        caches
          .match(url.pathname)
          .then((hit) => hit ?? (request.mode === "navigate" ? caches.match(OFFLINE) : undefined))
          .then((hit) => hit ?? Response.error()),
      ),
  );
});

self.addEventListener("push", (event) => {
  let data = { title: "Vitals", body: "Hard night on the band. Your top lever is ready.", url: "/" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title, { body: data.body, icon: "/icons/icon-192.png", data: { url: data.url } }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.url ?? "/"));
});
