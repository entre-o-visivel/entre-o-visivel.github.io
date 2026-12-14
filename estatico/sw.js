// Guarda uma cópia do site para abrir sem internet. Com internet, busca sempre a versão nova.
const CACHE = 'evi-/*VERSAO*/';
const ARQUIVOS = /*ARQUIVOS*/[];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('evi-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const guardado = async () => { const c = await caches.open(CACHE); const u = new URL(e.request.url); return (await c.match(e.request, { ignoreSearch: true })) || (u.pathname.endsWith('/') ? c.match('index.html') : undefined); };
    try { return await Promise.race([fetch(e.request), new Promise((_, r) => setTimeout(() => r(new Error('lento')), 5000))]); }
    catch { return (await guardado()) || fetch(e.request); }
  })());
});
