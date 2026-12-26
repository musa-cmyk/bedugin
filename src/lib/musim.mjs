import { waktuHari } from './beranda.mjs';
import { waktuSalat } from './salat.mjs';
import { hariRamadan, tambahHari, tanggalDi } from './tanggal.mjs';

export const MALAM_AWAL = 21;
/** Malam ke-N mendahului puasa hari ke-N, jadi berganti saat magrib. Siang hari menunjuk malam yang akan datang. */
export function malamAkhir(acuan, kota, saat) {
  const hari = tanggalDi(kota.zona, saat), h = hariRamadan(acuan, hari);
  if (h.fase !== 'ramadan') return null;
  const waktu = waktuHari(waktuSalat(kota, hari), saat), malam = waktu === 'sahur' || waktu === 'malam', ke = waktu === 'sahur' ? h.hari : h.hari + 1;
  if (ke < MALAM_AWAL || (ke === MALAM_AWAL && !malam)) return null;
  return { kini: Math.min(ke, h.total), total: h.total, malam: malam && ke <= h.total, habis: ke > h.total };
}
/** Suasana aplikasi: 'puncak' sejak malam ke-21, 'lebaran' sejak malam takbiran sampai tujuh hari sesudahnya. */
export function musim(acuan, kota, saat) {
  const hari = tanggalDi(kota.zona, saat), h = hariRamadan(acuan, hari);
  if (h.fase === 'lebaran') return 'lebaran';
  if (h.fase !== 'ramadan') return '';
  const malam = waktuHari(waktuSalat(kota, hari), saat) === 'malam';
  if (malam && h.hari === h.total && (h.total > 29 || acuan.lebaranPasti)) return 'lebaran';
  return malamAkhir(acuan, kota, saat) ? 'puncak' : '';
}
export const tanggalMalam = (acuan, ke) => tambahHari(acuan.mulai, ke - 1);
export const ganjil = (ke) => ke % 2 === 1;
/** Amalan yang cocok untuk orang ini. Saat haid, amalan yang mensyaratkan suci tidak ditampilkan. */
export const amalanUntuk = (daftar, orang, haid) => daftar.filter((a) => !(a.suci && haid) && !(a.dewasa && orang.jenis !== 'dewasa') && !(a.anak && orang.jenis !== 'anak'));
export const amalanSelesai = (c = {}) => [...(c.tarawih ? ['tarawih'] : []), ...(c.malam ?? [])];
