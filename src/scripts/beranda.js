import puncak from '../../data/puncak.json';
import { catatanTanggal, doaSekarang, sorotan, susunan, tanggalTarawih } from '../lib/beranda.mjs';
import { amalanSelesai, amalanUntuk, ganjil, malamAkhir, MALAM_AWAL, musim, tanggalMalam } from '../lib/musim.mjs';
import { SALAT, mulaiAgenda, teksRingkasan, ubahCatatan } from '../lib/planner.mjs';
import { jam } from '../lib/salat.mjs';
import { hariRamadan } from '../lib/tanggal.mjs';
import { $, bacaPlanner, el, ikon, pengaturan, tulisPlanner } from './bantu.js';
import { barisAgenda } from './ingatkan.js';
import { meriah } from './meriah.js';
import { simpanan } from './simpanan.js';

const SVG = 'http://www.w3.org/2000/svg';
const NAMA = { imsak: 'Imsak', subuh: 'Subuh', terbit: 'Terbit', zuhur: 'Zuhur', asar: 'Asar', magrib: 'Magrib', isya: 'Isya' };

/** Satu pasak di tepi bedug mewakili satu hari Ramadan. */
function gambarPasak(total, menyala, terang) {
  $('pasak').replaceChildren(...Array.from({ length: total }, (_, i) => {
    const sudut = (i / total) * 2 * Math.PI - Math.PI / 2, c = document.createElementNS(SVG, 'circle');
    for (const [k, v] of Object.entries({ cx: 160 + 141 * Math.cos(sudut), cy: 160 + 141 * Math.sin(sudut), r: terang && i >= 20 ? 9.5 : 7.5, class: `${i < menyala ? 'nyala' : 'padam'}${terang && i >= 20 ? ' akhir' : ''}` })) c.setAttribute(k, v);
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
    ...(o.jenis === 'dewasa' ? [...(t && !haid && !malamAkhir(acuan, kota, new Date()) ? [cek(`Tarawih malam ke-${hariRamadan(acuan, t).hari}`, sudah, ubah({ tarawih: !sudah }, t))] : []), cek('Sedekah', c.sedekah === true, ubah({ sedekah: !c.sedekah }))] : []));
  if (fokus >= 0) $('ringkas-hari').children[fokus]?.focus();
}
let malamPilihan = null;
/** Sepuluh lentera: menyala bila malam itu diisi ibadah. Malam yang terlewat tidak diberi tanda buruk. */
function gambarPuncak(kini, m, acuan) {
  const p = bacaPlanner(), o = p.orang.find((x) => x.id === p.aktif), c = (n) => p.catatan[o.id]?.[tanggalMalam(acuan, n)] ?? {}, n = Math.min(malamPilihan ?? kini, kini);
  const [kalimat, sumber] = puncak.semangat[(kini - MALAM_AWAL) % puncak.semangat.length];
  $('semangat').textContent = kalimat; $('semangat-sumber').textContent = sumber;
  const lama = document.activeElement?.dataset?.malam, fokus = [...$('amalan').children].indexOf(document.activeElement);
  $('malam-malam').replaceChildren(...Array.from({ length: m.total - MALAM_AWAL + 1 }, (_, i) => {
    const k = MALAM_AWAL + i, nyala = amalanSelesai(c(k)).length > 0;
    return el('li', {}, el('button', { type: 'button', class: `lentera${nyala ? ' menyala' : ''}${k === kini ? ' kini' : ''}`, 'data-malam': String(k), 'aria-pressed': String(k === n), disabled: k > kini, 'aria-label': `Malam ke-${k}${ganjil(k) ? ', malam ganjil' : ''}${nyala ? ', sudah diisi ibadah' : ''}`, onclick: () => { malamPilihan = k; gambarPuncak(kini, m, acuan); } }, el('span', { class: 'cahaya' }, String(k)), ganjil(k) ? ikon('star') : ''));
  }));
  const isi = c(n), haid = (isi.puasa ?? c(n - 1).puasa) === 'haid', daftar = amalanUntuk(puncak.amalan, o, haid), sudah = amalanSelesai(isi), jumlah = daftar.filter((a) => sudah.includes(a.id)).length;
  $('j-malam').textContent = `${n === kini && !m.habis ? (m.malam ? 'Malam ini, malam' : 'Nanti malam, malam') : 'Malam'} ke-${n}${ganjil(n) ? ' (ganjil)' : ''} · ${o.nama}`;
  $('amalan').replaceChildren(...daftar.map((a) => cek(a.nama, sudah.includes(a.id), () => {
    const ada = sudah.includes(a.id), malam = isi.malam ?? [];
    tulisPlanner(ubahCatatan(bacaPlanner(), o.id, tanggalMalam(acuan, n), a.id === 'tarawih' ? { tarawih: !ada } : { malam: ada ? malam.filter((x) => x !== a.id) : [...malam, a.id] }));
    gambarPuncak(kini, m, acuan); if (!ada && jumlah + 1 === daftar.length) meriah();
  })));
  $('ket-malam').textContent = jumlah === daftar.length ? 'Semua amalan malam ini sudah dikerjakan. Semoga Allah menerimanya.' : haid ? 'Sedang haid tetap bisa menghidupkan malam dengan doa, zikir, dan sedekah.' : jumlah ? `${jumlah} dari ${daftar.length} amalan. Semoga istikamah.` : 'Mulai dari satu amalan yang paling ringan.';
  if (lama) $('malam-malam').querySelector(`[data-malam="${lama}"]`)?.focus(); else if (fokus >= 0) $('amalan').children[fokus]?.focus();
}
let mulaiMalam = null;
function gambar() {
  const { kota, sudahPilih, acuan } = pengaturan(), kini = new Date(), s = sorotan(acuan, kota, kini), p = bacaPlanner(), suasana = musim(acuan, kota, kini), m = suasana === 'puncak' ? malamAkhir(acuan, kota, kini) : null;
  document.documentElement.dataset.waktu = s.waktu;
  for (const k of ['judul', 'kalimat', 'label', 'angka', 'bawah']) $(k).textContent = s[k];
  $('angka').classList.toggle('panjang', s.angka.length > 9);
  $('nama-kota').textContent = sudahPilih ? kota.nama : 'Jakarta. Ganti ke kotamu';
  $('perkiraan').textContent = catatanTanggal(acuan, s);
  $('perkiraan').hidden = !$('perkiraan').textContent;
  gambarPasak(s.total, s.fase === 'sebelum' ? 0 : s.fase === 'ramadan' ? s.hari : s.total, suasana === 'puncak');
  if (m) { if (mulaiMalam !== m.kini) { mulaiMalam = m.kini; malamPilihan = null; } gambarPuncak(m.kini, m, acuan); }
  if (suasana === 'lebaran') { $('j-raya').textContent = s.fase === 'ramadan' ? 'Malam takbiran' : 'Selamat Idulfitri'; if (s.hariIni === acuan.lebaran && simpanan.baca('meriah', '') !== s.hariIni) { simpanan.tulis('meriah', s.hariIni); meriah(); } }
  $('jadwal').replaceChildren(...Object.entries(NAMA).map(([n, nama]) => el('li', { class: s.w[n] <= kini && 'lewat' }, el('span', { teks: nama }), el('strong', { teks: jam(s.w[n], kota.zona) }))));
  gambarHariIni(s.hariIni);
  const agenda = p.agenda.filter((a) => +mulaiAgenda(a) + 3600000 > +kini).slice(0, 3);
  $('daftar-agenda').replaceChildren(...agenda.map((a) => barisAgenda(a)));
  $('rangkum').textContent = teksRingkasan(p, p.aktif, acuan);
  const doa = doaSekarang(s);
  for (const d of document.querySelectorAll('[data-doa]')) d.hidden = d.dataset.doa !== doa;
  const urutan = susunan(s.fase, s.waktu, suasana), tampil = (n) => urutan.includes(n) && !(n === 'agenda' && !agenda.length) && !(n === 'raya' && s.fase !== 'ramadan' && s.hariIni !== acuan.lebaran) && !(n === 'doa' && !doa) && !(n === 'planner' && s.fase !== 'ramadan');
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
