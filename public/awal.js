/** Dijalankan sebelum halaman digambar, supaya tema tidak berkedip. */
(() => {
  const akar = document.documentElement;
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(`bedugin:${k}`)); } catch { return null; } };
  const gelap = matchMedia('(prefers-color-scheme: dark)');
  const pasang = () => {
    const tema = baca('tema') ?? (gelap.matches ? 'gelap' : 'terang');
    akar.dataset.tema = tema;
    // Suasana terakhir dipakai dulu supaya tidak berkedip; umum.js menghitung ulang sesudahnya.
    const pilihan = baca('hias') ?? '', m = pilihan || (baca('musim') ?? '');
    akar.dataset.musim = m === 'mati' ? '' : m;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', { puncak: '#251452', lebaran: '#0B4A35' }[m] ?? '#1C2150');
  };
  pasang();
  gelap.addEventListener('change', pasang);
  addEventListener('storage', pasang);
  addEventListener('tema', pasang);
})();
