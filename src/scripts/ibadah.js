import { arahKiblat, hitungFidyah, hitungZakat, imsakiyah, juzHalaman, HALAMAN, pengingatHarian, rencanaKhatam } from '../lib/ibadah.mjs';
import { keIcsBanyak } from '../lib/kalender.mjs';
import { aturOrang, ringkasan, ubahCatatan } from '../lib/planner.mjs';
import { jam } from '../lib/salat.mjs';
import { hariRamadan, singkatanZona, tanggalDi, tanggalRamadan, teksTanggal } from '../lib/tanggal.mjs';
import { $, bacaPlanner, el, ikon, kabari, pengaturan, tulisPlanner, unduh } from './bantu.js';
import { simpanan } from './simpanan.js';
import { pasangTab } from './tab.js';

const { kota, acuan, sudahPilih } = pengaturan(), pendek = { day: 'numeric', month: 'short' };
const hariIni = () => tanggalDi(kota.zona, new Date());
const angka = (n) => n.toLocaleString('id-ID'), rupiah = (n) => `Rp${angka(n)}`;

// Imsakiyah
$('kota-jadwal').textContent = kota.nama;
const belumPasti = !acuan.mulaiPasti || !acuan.lebaranPasti;
$('catatan-jadwal').textContent = `Ramadan 1448 H, waktu ${singkatanZona(kota.zona)}.${sudahPilih ? '' : ' Kota belum dipilih, jadi yang tampil waktu Jakarta.'}${belumPasti ? ' Tanggalnya masih bisa berubah menunggu sidang isbat.' : ''}`;
$('isi-jadwal').replaceChildren(...imsakiyah(acuan, kota).map((j) => el('tr', { class: j.tanggal === hariIni() && 'kini', 'aria-current': j.tanggal === hariIni() && 'date' },
  el('th', { scope: 'row' }, el('strong', { teks: String(j.hari) }), el('span', { teks: teksTanggal(j.tanggal, pendek) })), ...['imsak', 'subuh', 'zuhur', 'asar', 'magrib', 'isya'].map((n) => el('td', { teks: jam(j.waktu[n], kota.zona) })))));
$('cetak').addEventListener('click', () => print());
$('buka-ingat-harian').addEventListener('click', () => {
  if (hariIni() >= acuan.lebaran) return kabari('Ramadan tahun ini sudah selesai.');
  $('harian-isi').textContent = `Untuk ${kota.nama}, sampai ${teksTanggal(tanggalRamadan(acuan).at(-1), { day: 'numeric', month: 'long' })}.${belumPasti ? ' Tanggal Ramadan masih bisa berubah. Sebaiknya pasang setelah sidang isbat supaya tidak perlu diulang.' : ''}`;
  $('panel-harian').showModal();
});
$('panel-harian').addEventListener('click', (e) => { if (e.target === e.currentTarget || e.target.closest('[data-tutup]')) e.currentTarget.close(); });
$('form-harian').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(e.target), acara = pengingatHarian(acuan, kota, { sahur: Number(d.get('sahur')), buka: Number(d.get('buka')) }).filter((a) => a.mulai > Date.now());
  $('panel-harian').close();
  if (!acara.length) return kabari('Tidak ada pengingat yang dipilih.');
  unduh('bedugin-sahur-dan-buka.ics', keIcsBanyak(acara, new Date()), 'text/calendar;charset=utf-8');
  kabari(`${acara.length} pengingat siap. Buka berkasnya untuk memasukkannya ke kalender.`, true);
});

// Khatam
let idKhatam = null;
function gambarKhatam() {
  const p = bacaPlanner(), dewasa = p.orang.filter((o) => o.jenis === 'dewasa'), o = dewasa.find((x) => x.id === (idKhatam ?? p.aktif)) ?? dewasa[0], fokus = document.activeElement?.dataset?.fokus;
  $('orang-khatam').hidden = dewasa.length < 2;
  if (!o) return $('isi-khatam').replaceChildren(el('p', { class: 'redup jarak', teks: 'Tilawah dicatat di planner Remaja/Dewasa. Tambahkan namanya dulu di Planner.' }));
  idKhatam = o.id;
  $('orang-khatam').replaceChildren(...dewasa.map((x) => el('button', { type: 'button', 'aria-pressed': String(x.id === o.id), 'data-fokus': `k-${x.id}`, onclick: () => { idKhatam = x.id; gambarKhatam(); } }, ikon('user'), el('span', { teks: x.nama }))));
  const kini = hariIni(), h = hariRamadan(acuan, kini), berjalan = h.fase === 'ramadan', target = o.khatam ?? 1;
  const semua = ringkasan(p, o.id, acuan).tilawah, sekarang = berjalan ? p.catatan[o.id]?.[kini]?.tilawah ?? 0 : 0;
  const r = rencanaKhatam({ target, dibaca: semua - sekarang, sisaHari: h.fase === 'sebelum' ? h.total : berjalan ? h.total - h.hari + 1 : 1 }), selesai = semua >= r.total;
  const catat = (n) => { tulisPlanner(ubahCatatan(bacaPlanner(), o.id, kini, { tilawah: Math.max(0, sekarang + n) })); gambarKhatam(); };
  const posisi = semua % HALAMAN;
  $('isi-khatam').replaceChildren(el('div', { class: 'isian' }, ...[
    el('label', { class: 'isi' }, 'Target Ramadan ini', el('select', { 'data-fokus': 'k-target', onchange: (e) => { tulisPlanner(aturOrang(bacaPlanner(), o.id, { khatam: Number(e.target.value) })); gambarKhatam(); } }, [1, 2, 3, 4, 5].map((n) => el('option', { value: n, selected: n === target, teks: `${n} kali khatam` })))),
    el('div', {}, el('progress', { max: r.total, value: Math.min(semua, r.total), 'aria-label': 'Kemajuan khatam' }), el('p', { teks: `${angka(semua)} dari ${angka(r.total)} halaman${posisi ? `, sekitar juz ${juzHalaman(posisi)}` : ''}` })),
    selesai && el('p', { class: 'besar', teks: 'Alhamdulillah, targetnya tercapai.' }),
    !selesai && h.fase !== 'lebaran' && h.fase !== 'selesai' && el('div', {}, el('p', { class: 'besar', teks: berjalan ? `Hari ini ${sekarang} dari ${r.perHari} halaman` : `${r.perHari} halaman sehari` }), el('p', { class: 'redup', teks: `Kira-kira ${r.perSalat} halaman setiap selesai salat wajib.` })),
    berjalan && el('div', { class: 'tombol-tombol' }, el('button', { type: 'button', class: 'tombol', disabled: !sekarang, 'data-fokus': 'k-1', onclick: () => catat(-1) }, ikon('minus'), 'Kurangi 1'), ...[1, 5, 20].map((n) => el('button', { type: 'button', class: 'tombol', 'data-fokus': `k+${n}`, onclick: () => catat(n) }, ikon('plus'), `${n} halaman`))),
    h.fase === 'sebelum' && el('p', { class: 'redup', teks: 'Tombol catat halaman muncul mulai hari pertama Ramadan.' }),
  ].filter(Boolean)));
  if (fokus?.startsWith('k')) document.querySelector(`[data-fokus="${CSS.escape(fokus)}"]`)?.focus();
}
gambarKhatam();
addEventListener('storage', (e) => { if (e.key === 'bedugin:pengaturan') location.reload(); else if (e.key === 'bedugin:planner') gambarKhatam(); });
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
let hariTerakhir = hariIni();
setInterval(() => { if (hariIni() !== hariTerakhir) { hariTerakhir = hariIni(); location.reload(); } }, 60000);

// Tasbih
const bilangan = (n, batas) => (Number.isInteger(n) && n >= 0 && n <= batas ? n : 0);
const mentah = simpanan.baca('tasbih', {}) ?? {}, tasbih = { zikir: document.querySelector(`[data-zikir="${CSS.escape(String(mentah.zikir))}"]`) ? mentah.zikir : 'subhanallah', target: [0, 33, 100].includes(mentah.target) ? mentah.target : 33, hitung: mentah.hitung && typeof mentah.hitung === 'object' ? mentah.hitung : {} };
const nilai = () => bilangan(tasbih.hitung[tasbih.zikir], 1e6);
function gambarTasbih() {
  const n = nilai(), t = tasbih.target, putaran = t ? Math.floor(n / t) : 0, tampil = t ? (n && n % t === 0 ? t : n % t) : n;
  for (const b of document.querySelectorAll('[data-zikir]')) b.setAttribute('aria-pressed', String(b.dataset.zikir === tasbih.zikir));
  $('jumlah-zikir').textContent = tampil; $('target-zikir').value = String(t);
  $('ket-zikir').textContent = !n ? 'Ketuk untuk menghitung' : t ? `dari ${t}${putaran ? `, selesai ${putaran} putaran` : ''}` : 'kali';
  simpanan.tulis('tasbih', tasbih);
}
$('ketuk').addEventListener('click', () => { const n = nilai() + 1; tasbih.hitung[tasbih.zikir] = n; navigator.vibrate?.(tasbih.target && n % tasbih.target === 0 ? [120, 60, 120] : 12); gambarTasbih(); });
$('pilih-zikir').addEventListener('click', (e) => { const z = e.target.closest('[data-zikir]')?.dataset.zikir; if (z) { tasbih.zikir = z; gambarTasbih(); } });
$('target-zikir').addEventListener('change', (e) => { tasbih.target = Number(e.target.value); gambarTasbih(); });
$('ulang-zikir').addEventListener('click', () => { tasbih.hitung[tasbih.zikir] = 0; gambarTasbih(); });
gambarTasbih();

// Zakat dan fidyah
const isiAngka = (kolom) => { const n = Number(kolom.value); return kolom.value !== '' && Number.isFinite(n) && n >= Number(kolom.min) && n <= Number(kolom.max || 1e7) ? n : null; };
function hitung() {
  const z = $('form-zakat').elements, f = $('form-fidyah').elements, jiwa = isiAngka(z.jiwa), harga = isiAngka(z.harga), hari = isiAngka(f.hari), perHari = isiAngka(f.harga);
  const utuh = (n) => n !== null && Number.isInteger(n);
  if (utuh(jiwa) && harga !== null) { const h = hitungZakat(jiwa, harga); $('hasil-zakat').replaceChildren(el('strong', { teks: `${angka(h.kg)} kg beras` }), el('span', { teks: `atau ${angka(h.liter)} liter, atau ${rupiah(h.uang)}` })); } else $('hasil-zakat').textContent = 'Isi jumlah jiwa 1 sampai 99 dan harga berasnya.';
  if (utuh(hari) && perHari !== null) $('hasil-fidyah').replaceChildren(el('strong', { teks: rupiah(hitungFidyah(hari, perHari)) }), el('span', { teks: `untuk ${hari} hari` })); else $('hasil-fidyah').textContent = 'Isi jumlah hari 1 sampai 365 dan nilainya per hari.';
}
for (const id of ['form-zakat', 'form-fidyah']) { $(id).addEventListener('input', hitung); $(id).addEventListener('submit', (e) => e.preventDefault()); }
hitung();

// Kiblat
const kiblat = arahKiblat(kota), MATA = ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'];
$('teks-kiblat').textContent = `${Math.round(kiblat)}° dari utara, ke arah ${MATA[Math.round(kiblat / 45) % 8]} (${kota.nama})`;
$('jarum').setAttribute('transform', `rotate(${kiblat} 120 120)`);
let terima = false, aktif = false;
function putar(e) {
  const layar = screen.orientation?.angle ?? 0, arah = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null);
  if (arah === null || !Number.isFinite(arah)) return;
  terima = true;
  const hadap = (arah + layar + 360) % 360, beda = Math.abs(((kiblat - hadap + 540) % 360) - 180);
  $('piringan').setAttribute('transform', `rotate(${-hadap} 120 120)`); $('penunjuk').setAttribute('visibility', 'visible');
  $('status-kompas').textContent = beda < 5 ? 'Sudah menghadap kiblat.' : 'Letakkan HP mendatar, lalu putar badan sampai panah lurus dengan segitiga di atas.';
  $('kompas').classList.toggle('pas', beda < 5);
}
$('pakai-kompas').addEventListener('click', async () => {
  if (aktif) return;
  try { if (await globalThis.DeviceOrientationEvent?.requestPermission?.() === 'denied') return void ($('status-kompas').textContent = 'Izin kompas ditolak. Pakai angka derajat di atas dengan aplikasi kompas.'); } catch { /* browser tanpa permintaan izin */ }
  aktif = true;
  addEventListener('deviceorientationabsolute', putar); addEventListener('deviceorientation', (e) => { if (e.webkitCompassHeading !== undefined) putar(e); });
  setTimeout(() => { if (terima) return; aktif = false; $('status-kompas').textContent = 'Perangkat ini tidak mengirim data kompas. Pakai angka derajat di atas dengan aplikasi kompas.'; }, 2500);
});
pasangTab();
