import { kocok } from './kuis.mjs';

// Tebak Kata
/** Kata dari kategori yang dipilih, diacak. Kata yang sudah muncul diletakkan di belakang. */
export function tumpukanKata(kategori, pilihan, sudah = [], acak = Math.random) {
  const semua = [...new Set(kategori.filter((k) => pilihan.includes(k.id)).flatMap((k) => k.kata))];
  return [...kocok(semua.filter((k) => !sudah.includes(k)), acak), ...kocok(semua.filter((k) => sudah.includes(k)), acak)];
}

// Cerdas Cermat: dua tim berebut, jawaban yang salah dilempar ke lawan
export const POIN = { rebut: 10, lempar: 5 };
export const cermatBaru = () => ({ tahap: 'rebut', tim: null, lempar: false, salah: [], skor: [0, 0], benar: null });
export const tekan = (s, tim) => (s.tahap === 'rebut' ? { ...s, tahap: 'jawab', tim } : s);
/** pilihan = nomor jawaban, atau null bila waktunya habis. */
export function jawab(s, pilihan, kunci) {
  if (s.tahap !== 'jawab' || s.salah.includes(pilihan)) return s;
  if (pilihan === kunci) return { ...s, tahap: 'selesai', benar: s.tim, skor: s.skor.map((n, i) => (i === s.tim ? n + (s.lempar ? POIN.lempar : POIN.rebut) : n)) };
  const salah = pilihan === null ? s.salah : [...s.salah, pilihan];
  return s.lempar ? { ...s, salah, tahap: 'selesai' } : { ...s, salah, lempar: true, tim: 1 - s.tim };
}
export const menyerah = (s) => (s.tahap === 'rebut' ? { ...s, tahap: 'selesai' } : s);
export const soalBerikut = (s) => ({ ...cermatBaru(), skor: s.skor });

// Bingo Kebaikan
export const SISI = 4;
export const bingoBaru = (daftar, acak = Math.random) => ({ kartu: kocok(daftar.map((d) => d.id), acak).slice(0, SISI * SISI), sudah: [] });
const GARIS = [...Array(SISI).keys()].flatMap((i) => [[...Array(SISI).keys()].map((j) => i * SISI + j), [...Array(SISI).keys()].map((j) => j * SISI + i)]).concat([[...Array(SISI).keys()].map((i) => i * (SISI + 1)), [...Array(SISI).keys()].map((i) => (i + 1) * (SISI - 1))]);
/** Kotak yang termasuk garis penuh, dan jumlah garisnya. */
export function garisBingo({ kartu, sudah }) { const penuh = GARIS.filter((g) => g.every((i) => sudah.includes(kartu[i]))); return { jumlah: penuh.length, kotak: [...new Set(penuh.flat())] }; }
export const tandaiBingo = (b, id) => (!b.kartu.includes(id) ? b : { ...b, sudah: b.sudah.includes(id) ? b.sudah.filter((x) => x !== id) : [...b.sudah, id] });
/** Kartu tersimpan yang masih cocok dengan daftar tantangan, atau null. */
export function sahkanBingo(b, daftar) {
  const ada = new Set(daftar.map((d) => d.id));
  if (!Array.isArray(b?.kartu) || b.kartu.length !== SISI * SISI || new Set(b.kartu).size !== b.kartu.length || !b.kartu.every((k) => ada.has(k))) return null;
  return { kartu: b.kartu, sudah: Array.isArray(b.sudah) ? [...new Set(b.sudah.filter((k) => b.kartu.includes(k)))] : [] };
}
