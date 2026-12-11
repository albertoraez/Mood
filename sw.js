// Service worker de Mood: permite instalar la app y abrirla sin conexión.
// Estrategia: siempre la versión más nueva si llega rápido; si la conexión va lenta, la copia guardada al momento.
const CACHE = "mood-v134";
const ASSETS = ["./", "./index.html", "./css/app.css", "./js/core.js", "./js/calendario.js", "./js/hoy.js", "./js/ajustes.js", "./js/dev.js", "./js/avisos.js", "./js/social.js", "./js/arranque.js", "./recap.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./favicon.ico", "./favicon-32.png"];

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
  // la app (/, /index.html, /?invite=…) siempre sale de la copia guardada; privacy.html y terms.html, de la suya
  const nav = e.request.mode === "navigate" && (url.pathname.endsWith("/") || url.pathname.endsWith("/index.html"));
  // Red primero, pero sin hacer esperar: si en 1,5 s no ha llegado la versión nueva (mala cobertura),
  // abre con la copia guardada y la nueva se guarda en cuanto llega.
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = nav ? "./index.html" : e.request;
    const net = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
    // estilos y código: si no está la versión exacta, vale la última guardada (mejor que quedarse sin estilos)
    const hit = await c.match(key, { ignoreSearch: nav }) || (!nav && await c.match(key, { ignoreSearch: true }));
    if (!hit) return net.catch(() => nav ? c.match("./index.html") : Response.error());
    e.waitUntil(net.catch(() => {}));
    const late = new Promise(ok => setTimeout(() => ok(hit), 1500));
    return Promise.race([net.catch(() => hit), late]);
  }));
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
