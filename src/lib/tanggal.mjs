/** Hitungan tanggal. Semua fungsi memakai zona kota, tidak pernah zona perangkat. */
const HARI = 86400000;
const GESER = { 'Asia/Jakarta': '+07:00', 'Asia/Makassar': '+08:00', 'Asia/Jayapura': '+09:00' };
const angka = (tanggal) => Date.parse(`${tanggal}T00:00:00Z`);
const selisih = (dari, ke) => Math.round((angka(ke) - angka(dari)) / HARI);

export const tambahHari = (tanggal, n) => new Date(angka(tanggal) + n * HARI).toISOString().slice(0, 10);
export const tanggalDi = (zona, saat) => new Intl.DateTimeFormat('en-CA', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit' }).format(saat);
export const saatDi = (zona, tanggal, jam) => new Date(`${tanggal}T${jam}:00${GESER[zona]}`);
export const zonaSah = (zona) => Object.hasOwn(GESER, zona);
export const singkatanZona = (zona) => ({ 'Asia/Jakarta': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT' })[zona];
export const tanggalSah = (t) => typeof t === 'string' && /^\d{4}-\d\d-\d\d$/.test(t) && !Number.isNaN(angka(t)) && tambahHari(t, 0) === t;
export const teksTanggal = (tanggal, gaya = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat('id-ID', { ...gaya, timeZone: 'UTC' }).format(angka(tanggal));

export function hariRamadan(acuan, tanggal) {
  const total = selisih(acuan.mulai, acuan.lebaran), ke = selisih(acuan.mulai, tanggal);
  if (ke < 0) return { fase: 'sebelum', hari: 0, sisa: -ke, total };
  if (ke < total) return { fase: 'ramadan', hari: ke + 1, sisa: total - ke, total };
  return { fase: ke < total + 7 ? 'lebaran' : 'selesai', hari: 0, sisa: 0, total };
}
export const tanggalRamadan = (acuan) => Array.from({ length: selisih(acuan.mulai, acuan.lebaran) }, (_, i) => tambahHari(acuan.mulai, i));
