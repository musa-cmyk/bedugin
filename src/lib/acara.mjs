import { saatDi, tanggalSah } from './tanggal.mjs';

export const USIA = { anak: 'Anak', semua: 'Semua umur', remaja: 'Remaja', dewasa: 'Dewasa' };
const ZONA = { WIB: 'Asia/Jakarta', WITA: 'Asia/Makassar', WIT: 'Asia/Jayapura' };
/** Membaca data/acara.txt. Baris yang salah menghentikan penerbitan dengan pesan yang menyebut nomor barisnya. */
export function bacaAcara(isi) {
  return isi.split(/\r?\n/).flatMap((baris, i) => {
    if (!baris.trim() || baris.trim().startsWith('#')) return [];
    const [tanggal, jam, zona, judul, stasiun, usia, link] = baris.split('|').map((x) => x.trim());
    const salah = !tanggalSah(tanggal) ? 'tanggal' : !/^([01]\d|2[0-3]):[0-5]\d$/.test(jam) ? 'jam' : !Object.hasOwn(ZONA, zona) ? 'zona' : !judul || !stasiun ? 'judul atau stasiun' : !Object.hasOwn(USIA, usia) ? 'usia' : !/^https?:\/\/\S+$/.test(link ?? '') ? 'link' : '';
    if (salah) throw new Error(`data/acara.txt baris ${i + 1}: ${salah} belum benar.`);
    return [{ id: `tv-${tanggal}-${jam.replace(':', '')}-${i}`, mulai: +saatDi(ZONA[zona], tanggal, jam), judul, stasiun, usia, link }];
  }).sort((a, b) => a.mulai - b.mulai);
}
/** Acara yang sedang berjalan (dianggap 60 menit) dan yang akan datang. */
export const mendatang = (acara, kini) => acara.filter((a) => a.mulai + 3600000 > kini);
export const bolehTampil = (usia, modeAnak) => !modeAnak || usia === 'anak' || usia === 'semua';
