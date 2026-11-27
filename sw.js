// CuentaFácil · trabajador de la app instalada: abre sin internet y se actualiza solo. Asesorías Contrif.
const CACHE = 'cuentafacil-venta-v1';
const BASE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/contrif.png', './icons/icon-32.png'];
const EXTERNOS = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cuentafacil-venta') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // La app: primero lo guardado (abre al instante y sin internet) y se actualiza en segundo plano
  if (u.origin === location.origin){
    e.respondWith(caches.open(CACHE).then(async c => {
      const k = r.mode === 'navigate' ? './index.html' : r;
      const hit = await c.match(k, {ignoreSearch:r.mode === 'navigate'});
      const red = fetch(r).then(res => { if (res.ok) c.put(k, res.clone()); return res; }).catch(() => null);
      return hit || (await red) || new Response('Sin conexión', {status:503});
    }));
    return;
  }
  // Componentes de PDF, Excel, QR y letras: se guardan la primera vez que se usan
  if (EXTERNOS.includes(u.hostname)){
    e.respondWith(caches.open(CACHE).then(async c => { const hit = await c.match(r); if (hit) return hit; const res = await fetch(r); if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }));
  }
});
