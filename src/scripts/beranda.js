import { catatanTanggal, doaSekarang, sorotan, susunan, tanggalTarawih } from '../lib/beranda.mjs';
import { SALAT, mulaiAgenda, teksRingkasan, ubahCatatan } from '../lib/planner.mjs';
import { jam } from '../lib/salat.mjs';
import { hariRamadan } from '../lib/tanggal.mjs';
import { $, bacaPlanner, el, ikon, pengaturan, tulisPlanner } from './bantu.js';
import { barisAgenda } from './ingatkan.js';

const SVG = 'http://www.w3.org/2000/svg';
const NAMA = { imsak: 'Imsak', subuh: 'Subuh', terbit: 'Terbit', zuhur: 'Zuhur', asar: 'Asar', magrib: 'Magrib', isya: 'Isya' };

/** Satu pasak di tepi bedug mewakili satu hari Ramadan. */
function gambarPasak(total, menyala) {
  $('pasak').replaceChildren(...Array.from({ length: total }, (_, i) => {
    const sudut = (i / total) * 2 * Math.PI - Math.PI / 2, c = document.createElementNS(SVG, 'circle');
    for (const [k, v] of Object.entries({ cx: 160 + 141 * Math.cos(sudut), cy: 160 + 141 * Math.sin(sudut), r: 7.5, class: i < menyala ? 'nyala' : 'padam' })) c.setAttribute(k, v);
    return c;
  }));
}
const cek = (label, aktif, ubah) => el('button', { type: 'button', class: 'cek', 'aria-pressed': String(aktif), onclick: ubah }, ikon('check'), el('span', { teks: label }));
function gambarHariIni(hari) {
  const p = bacaPlanner(), o = p.orang.find((x) => x.id === p.aktif), c = p.catatan[o.id]?.[hari] ?? {};
  const { acuan, kota } = pengaturan(), t = tanggalTarawih(acuan, kota, new Date()), sudah = p.catatan[o.id]?.[t]?.tarawih === true;
  const ubah = (perubahan, tanggal = hari) => () => { tulisPlanner(ubahCatatan(bacaPlanner(), o.id, tanggal, perubahan)); gambarHariIni(hari); };
  $('nama-orang').textContent = o.nama;
  const lima = c.salat?.length === 5, haid = c.puasa === 'haid';
  const fokus = [...$('ringkas-hari').children].indexOf(document.activeElement);
  $('ringkas-hari').replaceChildren(...(haid ? [] : [cek('Puasa', c.puasa === 'penuh', ubah({ puasa: c.puasa === 'penuh' ? '' : 'penuh' })), cek('Salat 5 waktu', lima, ubah({ salat: lima ? [] : SALAT }))]), ...(o.perempuan || haid ? [cek('Haid', haid, ubah({ puasa: haid ? '' : 'haid' }))] : []),
    ...(o.jenis === 'dewasa' ? [...(t && !haid ? [cek(`Tarawih malam ke-${hariRamadan(acuan, t).hari}`, sudah, ubah({ tarawih: !sudah }, t))] : []), cek('Sedekah', c.sedekah === true, ubah({ sedekah: !c.sedekah }))] : []));
  if (fokus >= 0) $('ringkas-hari').children[fokus]?.focus();
}
function gambar() {
  const { kota, sudahPilih, acuan } = pengaturan(), kini = new Date(), s = sorotan(acuan, kota, kini), p = bacaPlanner();
  document.documentElement.dataset.waktu = s.waktu;
  for (const k of ['judul', 'kalimat', 'label', 'angka', 'bawah']) $(k).textContent = s[k];
  $('angka').classList.toggle('panjang', s.angka.length > 9);
  $('nama-kota').textContent = sudahPilih ? kota.nama : 'Jakarta. Ganti ke kotamu';
  $('perkiraan').textContent = catatanTanggal(acuan, s);
  $('perkiraan').hidden = !$('perkiraan').textContent;
  gambarPasak(s.total, s.fase === 'sebelum' ? 0 : s.fase === 'ramadan' ? s.hari : s.total);
  $('jadwal').replaceChildren(...Object.entries(NAMA).map(([n, nama]) => el('li', { class: s.w[n] <= kini && 'lewat' }, el('span', { teks: nama }), el('strong', { teks: jam(s.w[n], kota.zona) }))));
  gambarHariIni(s.hariIni);
  const agenda = p.agenda.filter((a) => +mulaiAgenda(a) + 3600000 > +kini).slice(0, 3);
  $('daftar-agenda').replaceChildren(...agenda.map((a) => barisAgenda(a)));
  $('rangkum').textContent = teksRingkasan(p, p.aktif, acuan);
  const doa = doaSekarang(s);
  for (const d of document.querySelectorAll('[data-doa]')) d.hidden = d.dataset.doa !== doa;
  const urutan = susunan(s.fase, s.waktu), tampil = (n) => urutan.includes(n) && !(n === 'agenda' && !agenda.length) && !(n === 'doa' && !doa) && !(n === 'planner' && s.fase !== 'ramadan');
  for (const b of document.querySelectorAll('[data-bagian]')) b.hidden = !tampil(b.dataset.bagian);
  const kunci = urutan.join();
  if ($('bagian').dataset.urutan !== kunci) { $('bagian').dataset.urutan = kunci; for (const n of urutan) $('bagian').append(document.querySelector(`[data-bagian="${n}"]`)); }
}
let jeda;
/** Digambar ulang tepat saat menit berganti. */
function putar() { gambar(); clearTimeout(jeda); jeda = setTimeout(putar, 60000 - (Date.now() % 60000) + 50); }
putar();
document.addEventListener('visibilitychange', () => { if (!document.hidden) putar(); });
addEventListener('storage', gambar);
addEventListener('pageshow', (e) => { if (e.persisted) putar(); });
