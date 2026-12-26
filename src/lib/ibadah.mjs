import { Coordinates, Qibla } from 'adhan';
import { waktuSalat } from './salat.mjs';
import { tanggalRamadan } from './tanggal.mjs';

export const HALAMAN = 604;
export function rencanaKhatam({ target, dibaca, sisaHari }) {
  const total = HALAMAN * target, sisa = Math.max(0, total - dibaca), perHari = Math.ceil(sisa / Math.max(1, sisaHari));
  return { total, sisa, perHari, perSalat: Math.ceil(perHari / 5), selesai: sisa === 0 };
}
/** Mushaf standar 604 halaman: juz 1 dimulai di halaman 1, juz berikutnya di halaman 22, 42, dan seterusnya. */
export const juzHalaman = (h) => Math.min(30, Math.max(1, Math.floor((h - 2) / 20) + 1));
export const hitungZakat = (jiwa, hargaPerKg) => ({ kg: jiwa * 2.5, liter: jiwa * 3.5, uang: Math.round(jiwa * 2.5 * hargaPerKg) });
export const hitungFidyah = (hari, perHari) => hari * perHari;
export const arahKiblat = (kota) => Qibla(new Coordinates(kota.lintang, kota.bujur));
export const imsakiyah = (acuan, kota) => tanggalRamadan(acuan).map((tanggal, i) => ({ tanggal, hari: i + 1, waktu: waktuSalat(kota, tanggal) }));
/** Acara kalender untuk satu Ramadan. sahur = menit sebelum imsak, buka = menit sebelum magrib; 0 berarti tidak dipasang. */
export const pengingatHarian = (acuan, kota, { sahur, buka }) => imsakiyah(acuan, kota).flatMap(({ tanggal, hari, waktu }) => [
  sahur && { id: `sahur-${tanggal}`, judul: `Sahur hari ke-${hari}`, mulai: new Date(waktu.imsak - sahur * 60000), durasi: sahur, ingat: 0 },
  buka && { id: `buka-${tanggal}`, judul: `Buka puasa hari ke-${hari}`, mulai: waktu.magrib, durasi: 15, ingat: buka },
].filter(Boolean));
