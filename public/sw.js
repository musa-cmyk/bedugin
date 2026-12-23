const SIMPANAN = 'bedugin-v1';
const DASAR = new URL('./', self.location).pathname;

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const simpanan = await caches.open(SIMPANAN);
  const berkas = new Set(['meta/info.json', 'ikon/ikon.svg', 'awal.js'].map((b) => `${DASAR}${b}`));
  for (const halaman of [DASAR, `${DASAR}planner/`, `${DASAR}pengaturan/`]) {
    const balasan = await fetch(halaman, { cache: 'no-cache' });
    if (!balasan.ok) throw new Error(`Gagal menyimpan ${halaman}`);
    for (const [, b] of (await balasan.clone().text()).matchAll(/(?:href|src)="([^"]*\/_astro\/[^"]+)"/g)) berkas.add(b);
    await simpanan.put(halaman, balasan);
  }
  for (const b of berkas) {
    const balasan = await fetch(b);
    if (!balasan.ok) continue;
    if (b.endsWith('.js')) for (const [, f] of (await balasan.clone().text()).matchAll(/from\s*["']\.\/([^"']+\.js)["']/g)) berkas.add(new URL(f, new URL(b, self.location)).pathname);
    if (b.endsWith('.css')) for (const [, f] of (await balasan.clone().text()).matchAll(/url\(([^)]*-latin-wght-[^)]*)\)/g)) berkas.add(new URL(f, new URL(b, self.location)).pathname);
    await simpanan.put(b, balasan);
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const nama of await caches.keys()) if (nama.startsWith('bedugin-') && nama !== SIMPANAN) await caches.delete(nama);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(DASAR)) return;
  e.respondWith((async () => {
    const simpanan = await caches.open(SIMPANAN);
    if (url.pathname.includes('/_astro/')) {
      const ada = await simpanan.match(e.request, { ignoreVary: true });
      if (ada) return ada;
    }
    try {
      const balasan = await fetch(e.request);
      if (balasan.ok) await simpanan.put(e.request, balasan.clone());
      return balasan;
    } catch (galat) {
      const ada = await simpanan.match(e.request, { ignoreSearch: true, ignoreVary: true });
      if (ada) return ada;
      if (e.request.mode === 'navigate') return (await simpanan.match(DASAR)) ?? Response.error();
      throw galat;
    }
  })());
});
