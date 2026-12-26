import { kocok } from './kuis.mjs';
export const selesai = (p) => p.every((x, i) => x === (i + 1) % p.length);
/** Kotak 0 adalah ruang kosong. Mengembalikan papan yang sama bila kotak tidak bisa digeser. */
export function geser(p, i, n) {
  const k = p.indexOf(0);
  if (Math.abs(Math.floor(i / n) - Math.floor(k / n)) + Math.abs((i % n) - (k % n)) !== 1) return p;
  const h = [...p]; [h[i], h[k]] = [h[k], h[i]];
  return h;
}
/** Diacak lewat gerakan yang sah, jadi selalu bisa diselesaikan. */
export function acakPuzzle(n, acak = Math.random) {
  let p = Array.from({ length: n * n }, (_, i) => (i + 1) % (n * n)), dari = -1;
  for (let langkah = 0; langkah < n * n * 20 || selesai(p); langkah++) {
    const k = p.indexOf(0), bisa = [k - n, k + n, k % n ? k - 1 : -1, k % n < n - 1 ? k + 1 : -1].filter((i) => i >= 0 && i < n * n && i !== dari);
    dari = k; p = geser(p, bisa[Math.floor(acak() * bisa.length)], n);
  }
  return p;
}
export const kartuPasangan = (gambar, jumlah, acak = Math.random) => kocok(kocok(gambar, acak).slice(0, jumlah).flatMap((g) => [g, g]), acak);
