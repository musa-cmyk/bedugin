import { keGoogle, keIcs } from '../lib/kalender.mjs';
import { mulaiAgenda } from '../lib/planner.mjs';
import { singkatanZona, teksTanggal } from '../lib/tanggal.mjs';
import { $, el, ikon, unduh } from './bantu.js';

let acara;
/** Membuka panel untuk acara apa pun: agenda sekarang, tayangan nanti. */
export function ingatkan(a, keterangan) {
  acara = a;
  $('ingat-isi').textContent = `${a.judul}. ${keterangan}`;
  $('ingat-google').href = keGoogle(a);
  $('panel-ingat').showModal();
}
$('ingat-hp').addEventListener('click', () => { unduh('bedugin-pengingat.ics', keIcs(acara, new Date()), 'text/calendar;charset=utf-8'); $('panel-ingat').close(); });
$('ingat-google').addEventListener('click', () => $('panel-ingat').close());
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-tutup]')) d.close(); });

const waktuTeks = (a) => `${teksTanggal(a.tanggal, { weekday: 'long', day: 'numeric', month: 'long' })}, ${a.jam.replace(':', '.')} ${singkatanZona(a.zona)}`;
export const barisAgenda = (a, hapus) => el('li', {},
  el('div', {}, el('strong', { teks: a.judul }), el('span', { teks: waktuTeks(a) }), a.tempat && el('span', { teks: a.tempat })),
  +mulaiAgenda(a) > Date.now() && el('button', { class: 'tombol', type: 'button', 'aria-label': `Ingatkan aku: ${a.judul}`, onclick: () => ingatkan({ id: a.id, judul: a.judul, mulai: mulaiAgenda(a), durasi: 60, tempat: a.tempat, ingat: a.ingat }, `${waktuTeks(a)}.`) }, ikon('bell-plus'), el('span', { teks: 'Ingatkan aku' })),
  hapus && el('button', { class: 'tombol-ikon', type: 'button', 'aria-label': `Hapus ${a.judul}`, title: 'Hapus', onclick: hapus }, ikon('trash-2')));
