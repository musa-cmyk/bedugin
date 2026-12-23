import { CalculationMethod, Coordinates, Madhab, PrayerTimes, Rounding } from 'adhan';
import { tambahHari, tanggalDi } from './tanggal.mjs';

/** Sudut dan tambahan menit dicocokkan dengan jadwal Kemenag 2026; lihat tests/salat.test.mjs. */
function cara() {
  const p = CalculationMethod.Other();
  Object.assign(p, { fajrAngle: 20, ishaAngle: 18, madhab: Madhab.Shafi, rounding: Rounding.Up });
  p.adjustments = { fajr: 2, sunrise: -2, dhuhr: 3, asr: 2, maghrib: 3, isha: 2 };
  return p;
}
export function waktuSalat(kota, tanggal) {
  const [t, b, h] = tanggal.split('-').map(Number);
  const w = new PrayerTimes(new Coordinates(kota.lintang, kota.bujur), new Date(t, b - 1, h, 12), cara());
  return { imsak: new Date(w.fajr - 600000), subuh: w.fajr, terbit: w.sunrise, zuhur: w.dhuhr, asar: w.asr, magrib: w.maghrib, isya: w.isha };
}
export const jam = (saat, zona) => new Intl.DateTimeFormat('id-ID', { timeZone: zona, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(saat).replace(':', '.');
export function berikutnya(kota, saat) {
  const hari = tanggalDi(kota.zona, saat), w = waktuSalat(kota, hari);
  const [nama, waktu] = saat < w.imsak ? ['imsak', w.imsak] : saat < w.subuh ? ['subuh', w.subuh] : saat < w.magrib ? ['buka', w.magrib] : ['imsak', waktuSalat(kota, tambahHari(hari, 1)).imsak];
  return { nama, waktu, menit: Math.ceil((waktu - saat) / 60000) };
}
export function lama(menit) {
  if (menit < 1) return 'kurang dari 1 menit';
  const j = Math.floor(menit / 60), m = menit % 60;
  return [j && `${j} jam`, m && `${m} menit`].filter(Boolean).join(' ');
}
