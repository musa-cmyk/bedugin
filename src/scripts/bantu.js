import semuaKota from '../../data/kota.json';
import acuan from '../../data/tanggal.json';
import { plannerBaru, sahkan } from '../lib/planner.mjs';
import { simpanan } from './simpanan.js';

export const $ = (id) => document.getElementById(id);
/** Membuat elemen. Isi teks selalu lewat textContent, jadi masukan pengguna aman. */
export function el(tag, sifat = {}, ...anak) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(sifat)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'teks') e.textContent = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...anak.flat().filter((a) => a !== null && a !== undefined && a !== false));
  return e;
}
export const ikon = (nama) => document.querySelector(`template[data-ikon="${nama}"]`)?.content.firstElementChild.cloneNode(true) ?? '';

export function pengaturan() {
  const p = simpanan.baca('pengaturan', {}) ?? {}, pilihan = semuaKota.find((k) => k.id === p.kota), jenis = p.acuan === 'muhammadiyah' ? 'muhammadiyah' : 'pemerintah';
  return { kota: pilihan ?? semuaKota.find((k) => k.id === 'jakarta'), sudahPilih: Boolean(pilihan), jenis, acuan: acuan[jenis] };
}
export const aturPengaturan = (ubahan) => simpanan.tulis('pengaturan', { ...simpanan.baca('pengaturan', {}), ...ubahan });

let ingatan = null, sudahDiperiksa = false;
/** Data yang ada tetapi tidak terbaca disalin dulu, supaya tidak hilang tertimpa planner baru. */
function selamatkan() {
  if (sudahDiperiksa) return;
  sudahDiperiksa = true;
  try {
    const mentah = localStorage.getItem('bedugin:planner');
    if (!mentah) return;
    localStorage.setItem('bedugin:planner-rusak', mentah);
    kabari('Planner lama tidak terbaca. Salinannya disimpan di browser ini. Kalau punya cadangan, pulihkan lewat Pengaturan.', true);
  } catch { /* penyimpanan dimatikan */ }
}
/** Bila browser menolak menyimpan, data tetap hidup selama halaman terbuka. */
export function bacaPlanner() {
  const p = ingatan ?? sahkan(simpanan.baca('planner', null));
  if (p) return p;
  selamatkan();
  return plannerBaru();
}
export function tulisPlanner(p) {
  const berhasil = simpanan.tulis('planner', p);
  ingatan = berhasil ? null : p;
  if (!berhasil) kabari('Catatan tidak bisa disimpan di browser ini. Simpan cadangan sekarang.', true);
  return berhasil;
}

let jeda;
export function kabari(pesan, lamaTampil = false) {
  const k = $('kabar');
  k.textContent = pesan; k.hidden = false;
  clearTimeout(jeda); jeda = setTimeout(() => { k.hidden = true; }, lamaTampil ? 15000 : 4500);
}
export function unduh(nama, isi, jenis) {
  const url = URL.createObjectURL(new Blob([isi], { type: jenis }));
  const a = el('a', { href: url, download: nama });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
}
/** Menunggu pilihan pengguna. Mengembalikan true bila disetujui. */
export function pastikan(judul, isi, setuju) {
  const d = $('panel-pasti');
  $('pasti-judul').textContent = judul; $('pasti-isi').textContent = isi; $('pasti-ya').textContent = setuju;
  d.returnValue = ''; d.showModal();
  return new Promise((selesai) => { d.addEventListener('close', () => selesai(d.returnValue === 'ya'), { once: true }); });
}
