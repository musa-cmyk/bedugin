import { rencanaKhatam } from '../lib/ibadah.mjs';
import { bacaan, catatHalaman, jarakCatat, pindahKhatam, tambahHalaman } from '../lib/khatam.mjs';
import { angkaArab, juzDi } from '../lib/quran.mjs';
import { hariRamadan, tanggalDi } from '../lib/tanggal.mjs';
import { $, bacaPlanner, el, ikon, kabari, pastikan, pengaturan, tulisPlanner } from './bantu.js';
import { simpanan } from './simpanan.js';

const { kota, acuan } = pengaturan(), DASAR = document.body.dataset.dasar, DETIK = 10, UKURAN = [1.45, 1.7, 1.95, 2.25, 2.6, 3];
const hariIni = () => tanggalDi(kota.zona, new Date()), jepit = (n, a, b) => Math.min(b, Math.max(a, n));
const lama = simpanan.baca('quran', {}) ?? {}, atur = { hal: jepit(Number.isInteger(lama.hal) ? lama.hal : 1, 1, 604), ukuran: jepit(Number.isInteger(lama.ukuran) ? lama.ukuran : innerWidth < 736 ? 1 : 3, 0, UKURAN.length - 1), otomatis: lama.otomatis !== false };
const simpan = () => simpanan.tulis('quran', atur);
let mushaf = null, terakhir = null, terlihat = 0, sejak = Date.now();
const pembaca = (p = bacaPlanner()) => p.orang.find((o) => o.id === p.aktif);
const keadaan = (p = bacaPlanner()) => bacaan(p, pembaca(p).id, acuan, hariIni());

// Lama halaman benar-benar terlihat, supaya membalik cepat tidak ikut tercatat
const detik = () => (terlihat + (document.hidden ? 0 : Date.now() - sejak)) / 1000;
document.addEventListener('visibilitychange', () => { if (document.hidden) terlihat += Date.now() - sejak; sejak = Date.now(); });

function gambarHalaman() {
  if (!mushaf) return;
  const isi = mushaf.halaman[atur.hal - 1], bagian = [];
  let baris = null;
  for (const [s, a, teks] of isi) {
    if (a === 1 || !baris) {
      if (a === 1) { const [, nama, , , basmalah] = mushaf.surah[s - 1]; bagian.push(el('h2', { class: 'judul-surah', lang: 'ar', dir: 'rtl' }, el('span', { teks: `سورة ${nama}` })), basmalah && el('p', { class: 'basmalah', lang: 'ar', dir: 'rtl', teks: basmalah })); }
      baris = el('p', { class: 'ayat', lang: 'ar', dir: 'rtl' }); bagian.push(baris);
    }
    // Tanda wakaf diturunkan sedikit agar dekat dengan katanya; susunan hurufnya tetap
    baris.append(...teks.split(/( [\u06d6-\u06db])/).map((x, i) => (i % 2 ? el('span', { class: 'wakaf', teks: x }) : x)), el('span', { class: 'nomor-ayat', teks: `\u00a0\u06dd${angkaArab(a)}` }), ' ');
  }
  $('halaman').style.setProperty('--huruf-quran', `${UKURAN[atur.ukuran]}rem`);
  $('halaman').replaceChildren(...bagian.filter(Boolean));
  const [s] = isi[0], juz = juzDi(mushaf.juz, atur.hal), pilih = [...$('surah').options].findLast((o) => Number(o.value) <= atur.hal && Number(o.dataset.surah) <= Math.max(s, isi.find((x) => x[1] === 1)?.[0] ?? s));
  $('halaman').setAttribute('aria-label', `Halaman ${atur.hal}, juz ${juz}`);
  $('surah').selectedIndex = pilih.index; $('juz').selectedIndex = juz - 1; $('nomor').value = atur.hal;
  $('letak').replaceChildren(el('strong', { teks: `Hal. ${atur.hal}` }), el('span', { teks: `Juz ${juz}` }));
  $('mundur').disabled = atur.hal === 1; $('kecil').disabled = atur.ukuran === 0; $('besar').disabled = atur.ukuran === UKURAN.length - 1;
}
function gambarStatus() {
  const p = bacaPlanner(), o = pembaca(p), b = keadaan(p), h = hariRamadan(acuan, hariIni()), berjalan = b.masa === 'ramadan', n = jarakCatat(b, atur.hal), fokus = document.activeElement?.dataset?.fokus;
  $('orang').hidden = p.orang.length < 2;
  $('orang').replaceChildren(...p.orang.map((x) => el('button', { type: 'button', 'aria-pressed': String(x.id === o.id), 'data-fokus': x.id, onclick: () => { tulisPlanner({ ...bacaPlanner(), aktif: x.id }); terakhir = null; gambarStatus(); } }, ikon(x.jenis === 'anak' ? 'smile' : 'user'), el('span', { teks: x.nama }))));
  const target = o.khatam ?? 1, r = rencanaKhatam({ target, dibaca: b.total - b.hariIni, sisaHari: berjalan ? h.total - h.hari + 1 : h.fase === 'sebelum' ? h.sisa : 1 });
  const ket = berjalan ? `Hari ini ${b.hariIni} dari ${r.perHari} halaman. Total ${b.total} dari ${r.total}.` : b.masa === 'sebelum' ? `Hari ini ${b.hariIni} halaman, total ${b.total}. Saat Ramadan mulai, hitungannya mulai dari awal lagi.` : `Hari ini ${b.hariIni} halaman, total ${b.total} setelah Ramadan.`;
  const posisi = b.berikut === atur.hal ? (atur.otomatis ? 'Halaman ini tercatat sendiri saat kamu menekan Lanjut.' : 'Pencatatan otomatis dimatikan.') : `Khatammu sampai halaman ${b.berikut === 1 ? 604 : b.berikut - 1}. Halaman ${atur.hal} di luar urutannya, jadi tidak dicatat.`;
  $('status').replaceChildren(...[
    el('progress', { max: r.total, value: Math.min(b.total, r.total), 'aria-label': 'Kemajuan khatam' }), el('p', {}, el('strong', { teks: ket })), b.berikut !== atur.hal && el('button', { type: 'button', class: 'tombol', 'data-fokus': 'lanjutkan', onclick: () => ke(b.berikut) }, ikon('bookmark'), b.total || b.berikut > 1 ? `Lanjutkan di halaman ${b.berikut}` : 'Mulai dari halaman 1'),
    p.catatan[o.id]?.[hariIni()]?.puasa === 'haid' && el('p', { class: 'catatan' }, ikon('info'), el('span', {}, 'Ulama berbeda pendapat tentang membaca Al-Qur\'an saat haid. ', el('a', { href: `${DASAR}fikih/#quran-haid`, teks: 'Baca penjelasannya' }))),
  ].filter(Boolean));
  $('rinci').replaceChildren(el('p', { teks: b.total || b.berikut === atur.hal ? posisi : 'Buka halaman 1 untuk mulai khatam, atau mulai dari halaman yang sedang dibuka.' }),
    el('div', { class: 'tombol-tombol' }, ...[
      el('button', { type: 'button', class: 'cek', 'aria-pressed': String(atur.otomatis), 'data-fokus': 'otomatis', onclick: () => { atur.otomatis = !atur.otomatis; simpan(); gambarStatus(); } }, ikon('check'), el('span', { teks: 'Catat otomatis' })),
      b.berikut !== atur.hal && n > 1 && el('button', { type: 'button', class: 'tombol', 'data-fokus': 'susul', onclick: () => catat(n - 1) }, ikon('check'), n === 2 ? `Catat halaman ${b.berikut}` : `Catat halaman ${b.berikut} sampai ${atur.hal === 1 ? 604 : atur.hal - 1}`),
      b.berikut !== atur.hal && el('button', { type: 'button', class: 'tombol', 'data-fokus': 'pindah', onclick: async () => { if (b.total && !await pastikan('Pindahkan urutan khatam?', `Bacaan berikutnya dihitung mulai halaman ${atur.hal}. Jumlah halaman yang sudah tercatat tidak berubah.`, 'Pindahkan')) return; tulisPlanner(pindahKhatam(bacaPlanner(), o.id, acuan, hariIni(), atur.hal)); terakhir = null; gambarStatus(); } }, ikon('bookmark'), 'Khatam dari halaman ini'),
      terakhir && el('button', { type: 'button', class: 'tombol polos', 'data-fokus': 'batal', onclick: () => { const { id, hari, jumlah } = terakhir; terakhir = null; tulisPlanner(tambahHalaman(bacaPlanner(), id, hari, -jumlah)); gambarStatus(); } }, ikon('undo-2'), 'Batalkan catatan terakhir'),
    ].filter(Boolean)));
  if (fokus) $('mushaf').querySelector(`[data-fokus="${CSS.escape(fokus)}"]`)?.focus();
}
function catat(jumlah) { const o = pembaca(), hari = hariIni(); tulisPlanner(tambahHalaman(bacaPlanner(), o.id, hari, jumlah)); terakhir = { id: o.id, hari, jumlah }; gambarStatus(); }
function ke(hal, gulir = true) {
  atur.hal = jepit(hal, 1, 604); simpan(); terlihat = 0; sejak = Date.now();
  history.replaceState(null, '', `#${atur.hal}`);
  gambarHalaman(); gambarStatus();
  if (gulir) { $('halaman').scrollIntoView({ block: 'start', behavior: 'instant' }); $('halaman').focus({ preventScroll: true }); }
}
function lanjut() {
  if (!mushaf) return;
  const p = bacaPlanner(), o = pembaca(p), hari = hariIni(), selesai = atur.hal;
  if (atur.otomatis && keadaan(p).berikut === selesai) {
    if (detik() >= DETIK) {
      const baru = catatHalaman(p, o.id, acuan, hari, selesai); tulisPlanner(baru); terakhir = { id: o.id, hari, jumlah: 1 };
      const total = keadaan(baru).total; kabari(total % 604 === 0 ? 'Alhamdulillah, kamu sudah khatam.' : `Halaman ${selesai} tercatat untuk ${o.nama}.`, total % 604 === 0);
    } else kabari(`Halaman ${selesai} belum dicatat karena dibuka kurang dari ${DETIK} detik.`);
  }
  ke(selesai === 604 ? 1 : selesai + 1);
}
$('maju').addEventListener('click', lanjut);
$('mundur').addEventListener('click', () => ke(atur.hal - 1));
$('surah').addEventListener('change', (e) => ke(Number(e.target.value))); $('juz').addEventListener('change', (e) => ke(Number(e.target.value)));
$('nomor').addEventListener('change', (e) => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 604) ke(n); else { e.target.value = atur.hal; kabari('Halaman 1 sampai 604.'); } });
for (const [id, n] of [['kecil', -1], ['besar', 1]]) $(id).addEventListener('click', () => { atur.ukuran = jepit(atur.ukuran + n, 0, UKURAN.length - 1); simpan(); gambarHalaman(); });
addEventListener('keydown', (e) => { if (e.target.closest?.('input, select, dialog') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowLeft') lanjut(); else if (e.key === 'ArrowRight' && atur.hal > 1) ke(atur.hal - 1); });
// Usap seperti membalik mushaf: ke kanan untuk halaman berikutnya
let usap = null;
$('halaman').addEventListener('touchstart', (e) => { usap = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
$('halaman').addEventListener('touchend', (e) => { if (!usap) return; const x = e.changedTouches[0].clientX - usap[0], y = e.changedTouches[0].clientY - usap[1]; usap = null; if (Math.abs(x) < 70 || Math.abs(y) > Math.abs(x) / 2) return; if (x > 0) lanjut(); else if (atur.hal > 1) ke(atur.hal - 1); }, { passive: true });
addEventListener('storage', (e) => { if (e.key === 'bedugin:pengaturan') location.reload(); else if (e.key === 'bedugin:planner') { terakhir = null; gambarStatus(); } });
const dariAlamat = () => { const h = location.hash.slice(1); return h === 'lanjut' ? keadaan().berikut : /^\d{1,3}$/.test(h) && Number(h) >= 1 && Number(h) <= 604 ? Number(h) : atur.hal; };
addEventListener('hashchange', () => ke(dariAlamat()));
atur.hal = dariAlamat();
gambarStatus();
async function muat() {
  try {
    const balasan = await fetch($('mushaf').dataset.teks);
    if (!balasan.ok) throw new Error();
    const teks = await balasan.json();
    await Promise.race([document.fonts.load("1em 'Amiri Quran'", 'ب').catch(() => {}), new Promise((r) => { setTimeout(r, 4000); })]);
    mushaf = teks; ke(atur.hal, false);
  } catch { $('halaman').replaceChildren(el('p', { teks: 'Al-Qur\'an belum bisa dimuat. Periksa internetmu. Setelah terbuka sekali, halaman ini bisa dibaca tanpa internet.' }), el('button', { type: 'button', class: 'tombol', onclick: muat, teks: 'Coba lagi' })); }
}
muat();
