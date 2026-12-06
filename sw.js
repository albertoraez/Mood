// Service worker de Mood: permite instalar la app y abrirla sin conexión.
// Estrategia: red primero (siempre la versión más nueva) y caché como respaldo.
const CACHE = "mood-v23";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./favicon.ico", "./favicon-32.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // Supabase, Google, fuentes: directo a la red
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});

// Recordatorio diario (lo envía la función send-reminders de Supabase)
self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch { d = { title: "¿Cómo te has sentido hoy?", body: "Un minuto para ponerle nombre a tu día." }; }
  e.waitUntil(self.registration.showNotification(d.title || "Mood", {
    body: d.body || "", icon: "icon-192.png", badge: "icon-192.png", tag: d.tag || "mood-recordatorio", renotify: true,
    data: { url: d.url || "./?v=hoy" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "./?v=hoy", self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope)) { c.navigate(url); return c.focus(); }
    return clients.openWindow(url);
  }));
});
