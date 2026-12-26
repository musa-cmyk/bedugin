/** VERSI dan BERKAS diisi saat build oleh scripts/isi-sw.mjs. Versi berubah setiap terbitan. */
const VERSI = '__VERSI__';
const BERKAS = ['__BERKAS__'];
const SIMPANAN = `bedugin-${VERSI}`;
const DASAR = new URL('./', self.location).pathname;
const WAJIB = ['', 'planner/', 'ibadah/', 'hiburan/', 'pengaturan/', 'awal.js', ...BERKAS];
const COCOK = { ignoreVary: true };

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const simpanan = await caches.open(SIMPANAN);
  // Satu berkas wajib gagal berarti pemasangan diulang nanti; versi lama tetap dipakai.
  await simpanan.addAll(WAJIB.map((b) => new Request(`${DASAR}${b}`, { cache: b.startsWith('_astro/') ? 'default' : 'no-cache' })));
  await Promise.allSettled(['meta/info.json', 'ikon/ikon.svg'].map((b) => simpanan.add(`${DASAR}${b}`)));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const nama of await caches.keys()) if (nama.startsWith('bedugin-') && nama !== SIMPANAN) await caches.delete(nama);
  await self.clients.claim();
})()));
const buka = () => caches.open(SIMPANAN).catch(() => null);
const cari = async (simpanan, permintaan, pilihan) => (await simpanan?.match(permintaan, { ...COCOK, ...pilihan }).catch(() => undefined));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(DASAR)) return;
  e.respondWith((async () => {
    const simpanan = await buka();
    if (url.pathname.includes('/_astro/')) {
      const ada = await cari(simpanan, e.request);
      if (ada) return ada;
    }
    try {
      const balasan = await fetch(e.request);
      // Gagal menyimpan (misalnya memori penuh) tidak boleh merusak halaman yang sudah didapat.
      if (balasan.ok && simpanan) e.waitUntil(simpanan.put(e.request, balasan.clone()).catch(() => {}));
      return balasan;
    } catch (galat) {
      const ada = await cari(simpanan, e.request, { ignoreSearch: true });
      if (ada) return ada;
      if (e.request.mode === 'navigate') return (await cari(simpanan, DASAR)) ?? Response.error();
      throw galat;
    }
  })());
});
