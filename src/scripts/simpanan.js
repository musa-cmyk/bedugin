/** Penyimpanan di perangkat pengunjung. Aman bila browser mematikannya. */
export const simpanan = {
  baca(kunci, bawaan) { try { return JSON.parse(localStorage.getItem(`bedugin:${kunci}`)) ?? bawaan; } catch { return bawaan; } },
  tulis(kunci, nilai) { try { localStorage.setItem(`bedugin:${kunci}`, JSON.stringify(nilai)); return true; } catch { return false; } },
};
