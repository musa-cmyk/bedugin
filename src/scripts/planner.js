import { tanggalTarawih } from '../lib/beranda.mjs';
import { SALAT, aturOrang, hapusAgenda, hapusOrang, tambahAgenda, tambahOrang, ringkasan, tambahTarget, teksRingkasan, ubahCatatan, ubahOrang } from '../lib/planner.mjs';
import { hariRamadan, singkatanZona, tanggalDi, tanggalRamadan, teksTanggal } from '../lib/tanggal.mjs';
import { $, bacaPlanner, el, ikon, pastikan, pengaturan, tulisPlanner } from './bantu.js';
import { barisAgenda } from './ingatkan.js';

const { kota, acuan } = pengaturan();
const hariIni = () => tanggalDi(kota.zona, new Date());
const daftarHari = tanggalRamadan(acuan);
let pilihan = daftarHari.includes(hariIni()) ? hariIni() : hariRamadan(acuan, hariIni()).fase === 'sebelum' ? daftarHari[0] : daftarHari.at(-1);

/** Selalu membaca ulang sebelum menulis, supaya dua tab yang terbuka tidak saling menimpa. */
function ubah(f) {
  const lama = document.activeElement?.dataset?.fokus;
  tulisPlanner(f(bacaPlanner()));
  gambar();
  if (lama) document.querySelector(`[data-fokus="${CSS.escape(lama)}"]`)?.focus();
}
const STIKER = { anak: [['penuh', 'Puasa penuh', 'star'], ['setengah', 'Setengah hari', 'star-half'], ['tidak', 'Belum puasa', 'circle-off']], dewasa: [['penuh', 'Puasa', 'star'], ['tidak', 'Tidak puasa', 'circle-off']] };
const besar = (t) => t[0].toUpperCase() + t.slice(1);

function gambarOrang(p) {
  $('orang').replaceChildren(...p.orang.map((o) => el('button', { type: 'button', 'aria-pressed': String(o.id === p.aktif), 'data-fokus': o.id, onclick: () => ubah((x) => ({ ...x, aktif: o.id })) }, ikon(o.jenis === 'anak' ? 'smile' : 'user'), el('span', { teks: o.nama }))));
}
function gambarHari(p, o) {
  const kini = hariIni();
  $('hari').replaceChildren(...daftarHari.map((t, i) => {
    const puasa = p.catatan[o.id]?.[t]?.puasa;
    return el('button', { type: 'button', class: t === kini && 'kini', 'data-puasa': puasa, 'data-fokus': t, 'aria-pressed': String(t === pilihan), 'aria-label': `Hari ke-${i + 1}, ${teksTanggal(t)}${puasa ? `, ${STIKER[o.jenis].find(([n]) => n === puasa)?.[1]}` : ''}`, onclick: () => { pilihan = t; gambar(); document.querySelector(`[data-fokus="${t}"]`)?.focus(); } }, String(i + 1));
  }));
}
function gambarIsian(p, o) {
  const hari = pilihan, c = p.catatan[o.id]?.[hari] ?? {}, nanti = pilihan > hariIni(), anak = o.jenis === 'anak';
  const catat = (perubahan) => ubah((x) => ubahCatatan(x, o.id, hari, perubahan));
  const tombol = (kunci, label, gambarIkon, aktif, aksi, mati = nanti) => el('button', { type: 'button', class: 'cek', disabled: mati, 'aria-pressed': String(aktif), 'data-fokus': `isi-${kunci}`, onclick: aksi }, ikon(gambarIkon), el('span', { teks: label }));
  const tukar = (daftar, x) => (daftar.includes(x) ? daftar.filter((y) => y !== x) : [...daftar, x]);
  const kelompok = (judul, ...isi) => el('div', { class: 'kelompok', role: 'group', 'aria-label': judul }, el('h3', { teks: judul }), el('div', { class: 'cek-cek' }, ...isi));
  const halaman = c.tilawah ?? 0;
  $('isian').classList.toggle('anak', anak);
  $('isian').replaceChildren(...[
    el('div', { class: 'kepala-bagian' }, el('h2', { teks: `Hari ke-${daftarHari.indexOf(pilihan) + 1}` }), el('span', { class: 'redup', teks: teksTanggal(pilihan, { weekday: 'long', day: 'numeric', month: 'long' }) })),
    nanti && el('p', { class: 'belum', teks: 'Hari ini belum tiba. Nanti bisa dicentang di sini.' }),
    kelompok('Puasa', ...STIKER[o.jenis].map(([n, label, g]) => tombol(`puasa-${n}`, label, g, c.puasa === n, () => catat({ puasa: c.puasa === n ? '' : n })))),
    kelompok('Salat', ...SALAT.map((s) => tombol(`salat-${s}`, besar(s), 'check', (c.salat ?? []).includes(s), () => catat({ salat: tukar(c.salat ?? [], s) })))),
    !anak && kelompok('Amalan', tombol('tarawih', `Tarawih malam ke-${daftarHari.indexOf(pilihan) + 1}`, 'moon', c.tarawih === true, () => catat({ tarawih: !c.tarawih }), nanti && pilihan !== tanggalTarawih(acuan, kota, new Date())), tombol('sedekah', 'Sedekah', 'hand-heart', c.sedekah === true, () => catat({ sedekah: !c.sedekah }))),
    !anak && el('div', { class: 'kelompok' }, el('h3', { teks: 'Tilawah' }), el('div', { class: 'hitung' },
      el('button', { type: 'button', class: 'tombol-ikon', disabled: nanti || !halaman, 'aria-label': 'Kurangi satu halaman', 'data-fokus': 'isi-kurang', onclick: () => catat({ tilawah: halaman - 1 }) }, ikon('minus')),
      el('output', { teks: `${halaman} halaman` }),
      el('button', { type: 'button', class: 'tombol-ikon', disabled: nanti, 'aria-label': 'Tambah satu halaman', 'data-fokus': 'isi-lebih', onclick: () => catat({ tilawah: halaman + 1 }) }, ikon('plus')))),
    !anak && el('div', { class: 'kelompok' }, el('h3', { teks: 'Target sendiri' }),
      el('div', { class: 'cek-cek' }, ...o.target.map((t) => el('span', { class: 'target' }, tombol(t.id, t.teks, 'check', (c.target ?? []).includes(t.id), () => catat({ target: tukar(c.target ?? [], t.id) })), el('button', { type: 'button', class: 'tombol-ikon', 'aria-label': `Hapus target ${t.teks}`, title: 'Hapus target', onclick: async () => { if (await pastikan('Hapus target?', `"${t.teks}" tidak akan muncul lagi di semua hari.`, 'Hapus')) ubah((x) => ubahOrang(x, o.id, { target: x.orang.find((y) => y.id === o.id).target.filter((y) => y.id !== t.id) })); } }, ikon('trash-2'))))),
      o.target.length < 10 && el('form', { class: 'tambah', onsubmit: (e) => { e.preventDefault(); const isi = e.target.elements.teks.value.trim(); if (isi) ubah((x) => tambahTarget(x, o.id, isi)); } }, el('input', { name: 'teks', maxlength: 60, placeholder: 'Misalnya: baca buku 15 menit', 'aria-label': 'Target baru', autocomplete: 'off', 'data-fokus': 'isi-target' }), el('button', { class: 'tombol' }, ikon('plus'), 'Tambah'))),
    anak && el('label', { class: 'isi' }, el('strong', { teks: 'Satu kebaikan hari ini' }), el('input', { maxlength: 140, disabled: nanti, value: c.kebaikan ?? '', placeholder: 'Misalnya: membantu ibu menyiapkan takjil', autocomplete: 'off', 'data-fokus': 'isi-baik', oninput: (e) => tulisPlanner(ubahCatatan(bacaPlanner(), o.id, hari, { kebaikan: e.target.value })) })),
    p.orang.length > 1 && el('button', { type: 'button', class: 'tombol polos hapus', onclick: async () => { if (await pastikan(`Hapus ${o.nama}?`, `Semua catatan ${o.nama} di perangkat ini ikut terhapus.`, 'Hapus')) ubah((x) => hapusOrang(x, o.id)); } }, ikon('trash-2'), `Hapus planner ${o.nama}`),
  ].filter(Boolean));
}
function gambar() {
  const p = bacaPlanner(), o = p.orang.find((x) => x.id === p.aktif);
  gambarOrang(p); gambarHari(p, o); gambarIsian(p, o);
  $('ringkasan').textContent = teksRingkasan(p, o.id, acuan);
  const perlu = ringkasan(p, o.id, acuan).perluDiganti, ganti = Math.min(o.diganti ?? 0, perlu), atur = (n) => () => ubah((x) => aturOrang(x, o.id, { diganti: n }));
  $('ganti').hidden = !perlu;
  $('ganti').replaceChildren(el('span', { teks: ganti === perlu ? `Semua ${perlu} hari sudah diganti` : `Puasa yang sudah diganti: ${ganti} dari ${perlu} hari` }), el('div', { class: 'hitung' }, el('button', { type: 'button', class: 'tombol-ikon', disabled: !ganti, 'aria-label': 'Kurangi satu hari pengganti', 'data-fokus': 'ganti-kurang', onclick: atur(ganti - 1) }, ikon('minus')), el('button', { type: 'button', class: 'tombol-ikon', disabled: ganti >= perlu, 'aria-label': 'Tambah satu hari pengganti', 'data-fokus': 'ganti-lebih', onclick: atur(ganti + 1) }, ikon('plus'))));
  $('daftar-agenda').replaceChildren(...(p.agenda.length ? p.agenda.map((a) => barisAgenda(a, async () => { if (await pastikan('Hapus agenda?', `"${a.judul}" akan dihapus dari Bedugin. Yang sudah masuk kalender HP tidak ikut terhapus.`, 'Hapus')) ubah((x) => hapusAgenda(x, a.id)); })) : [el('li', { class: 'redup', teks: 'Belum ada agenda. Tambahkan bukber, kajian, atau jadwal mudik.' })]));
}
$('tambah-orang').addEventListener('click', () => { $('form-orang').reset(); $('panel-orang').showModal(); });
/** Menyimpan isian. Bila ditolak, panel tetap terbuka dan alasannya tampil di kolomnya. */
function kirim(form, panel, f, alasan) {
  const p = bacaPlanner();
  if (f(p) !== p) { $(panel).close(); return ubah(f); }
  const [nama, pesan] = alasan(p), kolom = form.elements[nama];
  kolom.setCustomValidity(pesan); kolom.reportValidity();
}
for (const id of ['form-orang', 'form-agenda']) $(id).addEventListener('input', (e) => e.target.setCustomValidity(''));
$('form-orang').addEventListener('submit', (e) => { e.preventDefault(); const d = new FormData(e.target); kirim(e.target, 'panel-orang', (p) => tambahOrang(p, d.get('nama'), d.get('jenis')), (p) => ['nama', p.orang.length >= 12 ? 'Paling banyak 12 nama di satu perangkat.' : 'Tulis namanya dulu.']); });
$('zona').textContent = singkatanZona(kota.zona);
$('tambah-agenda').addEventListener('click', () => { const f = $('form-agenda'); f.reset(); f.elements.tanggal.min = hariIni(); f.elements.tanggal.value = pilihan < hariIni() ? hariIni() : pilihan; $('panel-agenda').showModal(); });
$('form-agenda').addEventListener('submit', (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); kirim(e.target, 'panel-agenda', (p) => tambahAgenda(p, { ...d, ingat: Number(d.ingat), zona: kota.zona }), () => (d.judul.trim() ? ['tanggal', 'Periksa lagi tanggalnya.'] : ['judul', 'Tulis nama acaranya dulu.'])); });
addEventListener('storage', (e) => { if (e.key === 'bedugin:pengaturan') location.reload(); else if (e.key === 'bedugin:planner') gambar(); });
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
const tanda = () => `${hariIni()}|${tanggalTarawih(acuan, kota, new Date())}`;
let terakhir = hariIni(), tandaTerakhir = tanda();
/** Menggambar ulang saat tanggal atau malam berganti, kecuali pengguna sedang mengetik. */
function segarkan() {
  if (document.hidden || tanda() === tandaTerakhir || document.activeElement?.tagName === 'INPUT') return;
  if (pilihan === terakhir && daftarHari.includes(hariIni())) pilihan = hariIni();
  terakhir = hariIni(); tandaTerakhir = tanda(); gambar();
}
setInterval(segarkan, 30000);
document.addEventListener('visibilitychange', segarkan);
gambar();
