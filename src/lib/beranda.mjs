import { berikutnya, jam, lama, waktuSalat } from './salat.mjs';
import { hariRamadan, singkatanZona, tambahHari, tanggalDi, teksTanggal } from './tanggal.mjs';

export const waktuHari = (w, saat) => (saat < w.subuh ? 'sahur' : saat < w.asar ? 'siang' : saat < w.magrib ? 'sore' : 'malam');
export function susunan(fase, waktu, musim = '') {
  const biasa = susunanBiasa(fase, waktu);
  return musim === 'puncak' ? [...(waktu === 'sore' || waktu === 'sahur' ? biasa.slice(0, 1) : []), 'puncak', ...biasa.slice(waktu === 'sore' || waktu === 'sahur' ? 1 : 0)] : musim === 'lebaran' ? ['raya', ...biasa] : biasa;
}
function susunanBiasa(fase, waktu) {
  if (fase === 'sebelum') return ['persiapan', 'doa', 'agenda', 'pintas', 'salat'];
  if (fase !== 'ramadan') return ['lebaran', 'planner', 'agenda', 'pintas', 'salat'];
  return waktu === 'sahur' || waktu === 'sore' ? ['salat', 'doa', 'planner', 'agenda', 'pintas'] : ['planner', 'doa', 'agenda', 'pintas', 'salat'];
}
/** Isi bedug di beranda: judul, kalimat, label, angka besar, dan keterangan di bawahnya. */
export function sorotan(acuan, kota, saat) {
  const hari = tanggalDi(kota.zona, saat), h = hariRamadan(acuan, hari), w = waktuSalat(kota, hari), waktu = waktuHari(w, saat), malam = waktu === 'malam';
  const dasar = { ...h, waktu, w, hariIni: hari }, tujuan = teksTanggal(acuan.mulai);
  const mundur = () => { const n = berikutnya(kota, saat); return { label: `Menuju ${n.nama}`, angka: lama(n.menit), bawah: `${jam(n.waktu, kota.zona)} ${singkatanZona(kota.zona)}` }; };
  if (h.fase === 'sebelum') {
    if (h.sisa === 1 && malam) return { ...dasar, judul: acuan.mulaiPasti ? 'Besok puasa pertama' : 'Besok diperkirakan puasa pertama', kalimat: 'Tarawih malam ke-1. Siapkan sahurmu.', ...mundur() };
    const isbat = h.sisa === 2 && malam && !acuan.mulaiPasti;
    return { ...dasar, judul: isbat ? 'Pantau hasil sidang isbat' : 'Ramadan sebentar lagi', kalimat: isbat ? 'Puasa bisa mulai besok atau lusa, tergantung hasilnya.' : `1 Ramadan 1448 H: ${tujuan}.`, label: 'Menuju Ramadan', angka: `${h.sisa} hari`, bawah: teksTanggal(acuan.mulai, { day: 'numeric', month: 'long' }) };
  }
  if (h.fase === 'ramadan') {
    if (malam && h.hari === 29 && !acuan.lebaranPasti) return { ...dasar, judul: 'Menunggu sidang isbat', kalimat: 'Hasilnya menentukan apakah besok masih puasa atau sudah Lebaran.', label: 'Sidang isbat', angka: 'Malam ini', bawah: 'Cek pengumuman resmi' };
    if (malam && h.hari === h.total) return { ...dasar, judul: 'Malam Idulfitri', kalimat: 'Ramadan sudah selesai. Semoga ibadah kita diterima.', label: 'Malam takbiran', angka: 'Besok', bawah: 'Idulfitri 1448 H' };
    const kalimat = malam ? `Tarawih malam ke-${h.hari + 1}.${h.hari + 1 >= 21 ? (h.hari % 2 ? ' Hidupkan malam ini dengan ibadah.' : ' Malam ganjil, perbanyak doa.') : ''}` : { sahur: 'Selamat sahur. Jangan lupa niat.', siang: 'Semoga lancar puasanya.', sore: 'Sebentar lagi berbuka.' }[waktu];
    return { ...dasar, judul: `Ramadan hari ke-${h.hari}`, kalimat, ...mundur() };
  }
  if (h.fase === 'lebaran') return { ...dasar, judul: 'Selamat Idulfitri', kalimat: 'Mohon maaf lahir dan batin.', label: 'Idulfitri', angka: '1448 H', bawah: teksTanggal(acuan.lebaran, { day: 'numeric', month: 'long' }) };
  return { ...dasar, judul: 'Sampai jumpa Ramadan depan', kalimat: 'Catatan plannermu masih tersimpan di sini.', label: 'Ramadan 1448 H', angka: 'Selesai', bawah: `${h.total} hari` };
}
/** Doa yang paling berguna saat ini; null bila tidak ada. s adalah hasil sorotan(). */
export function doaSekarang(s) {
  const malam = s.waktu === 'malam';
  if (s.fase === 'sebelum') return s.sisa === 1 && malam ? 'niat-puasa' : null;
  if (s.fase !== 'ramadan' || s.waktu === 'siang') return null;
  if (s.waktu === 'sahur') return 'niat-puasa';
  if (s.waktu === 'sore') return 'berbuka';
  if (s.hari === s.total) return 'niat-zakat';
  return s.hari + 1 >= 21 ? 'lailatulqadar' : 'witir';
}
/** Keterangan untuk tanggal yang belum resmi. Kosong bila tidak perlu ditampilkan. */
export function catatanTanggal(acuan, h) {
  if (h.fase === 'sebelum' && !acuan.mulaiPasti) return 'Tanggal 1 Ramadan masih perkiraan, menunggu sidang isbat.';
  return h.fase === 'ramadan' && h.hari >= 28 && !(h.hari === 30 && h.waktu === 'malam') && !acuan.lebaranPasti ? 'Tanggal Lebaran masih perkiraan, menunggu sidang isbat.' : '';
}
/** Tarawih malam ke-N mendahului puasa hari ke-N, jadi sesudah magrib yang dicatat adalah tanggal besok. */
export function tanggalTarawih(acuan, kota, saat) {
  const hari = tanggalDi(kota.zona, saat), t = saat >= waktuSalat(kota, hari).magrib ? tambahHari(hari, 1) : hari;
  return hariRamadan(acuan, t).fase === 'ramadan' ? t : null;
}
