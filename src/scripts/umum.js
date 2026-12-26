import { bacaPlanner, kabari, pengaturan } from './bantu.js';
import { musim } from '../lib/musim.mjs';
import { mulaiAgenda } from '../lib/planner.mjs';
import { jam } from '../lib/salat.mjs';
import { simpanan } from './simpanan.js';

const { dasar } = document.body.dataset;
const ENAM_JAM = 6 * 3600000;
const $ = (id) => document.getElementById(id);
const elemen = (tag, isi, kelas) => Object.assign(document.createElement(tag), { textContent: isi, className: kelas ?? '' });

// Lonceng
const panel = $('panel-info');
const urutkan = (info) => [...(info?.announcements ?? [])].sort((a, b) => Number(b.pinned ?? false) - Number(a.pinned ?? false) || b.date.localeCompare(a.date));
let info = simpanan.baca('info', null);

function gambarInfo() {
  const semua = urutkan(info);
  const dibaca = simpanan.baca('dibaca', []);
  const baru = semua.filter((i) => !dibaca.includes(i.id)).length;
  $('lencana').hidden = !baru;
  $('lencana').textContent = baru;
  $('lonceng').setAttribute('aria-label', baru ? `Pemberitahuan, ${baru} belum dibaca` : 'Pemberitahuan');
  if (!semua.length) return;
  $('daftar-info').replaceChildren(...semua.map((i) => {
    const kotak = elemen('article', '');
    const waktu = elemen('time', new Date(`${i.date}T00:00:00`).toLocaleDateString('id-ID', { dateStyle: 'long' }));
    kotak.append(elemen('h3', i.title), elemen('p', i.body), waktu);
    if (/^https:\/\//.test(i.url ?? '')) kotak.append(Object.assign(elemen('a', 'Buka'), { href: i.url }));
    return kotak;
  }));
}
function bukaPanel() {
  panel.showModal();
  simpanan.tulis('dibaca', urutkan(info).map((i) => i.id));
  $('lencana').hidden = true;
}
async function ambilInfo(paksa = false) {
  if (!paksa && info && Date.now() - simpanan.baca('diperiksa', 0) < ENAM_JAM) return;
  try {
    const balasan = await fetch(`${dasar}meta/info.json`, { cache: 'no-cache', signal: AbortSignal.timeout(8000) });
    if (!balasan.ok) return;
    info = await balasan.json();
    simpanan.tulis('info', info);
    simpanan.tulis('diperiksa', Date.now());
  } catch { /* offline: pakai data terakhir */ }
}
$('lonceng').addEventListener('click', bukaPanel);
$('periksa-info').addEventListener('click', async (e) => { e.currentTarget.disabled = true; await ambilInfo(true); gambarInfo(); $('periksa-info').disabled = false; });
panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('[data-tutup]')) panel.close(); });
gambarInfo();
ambilInfo().then(() => {
  gambarInfo();
  if (urutkan(info).some((i) => i.type === 'penting' && !simpanan.baca('dibaca', []).includes(i.id))) bukaPanel();
});

// Suasana berganti sendiri: malam ke-21, malam takbiran, dan sesudah Lebaran
function periksaSuasana() {
  const { acuan, kota } = pengaturan(), m = musim(acuan, kota, new Date());
  if (simpanan.baca('musim', '') !== m) simpanan.tulis('musim', m);
  if (!simpanan.baca('hias', '') && document.documentElement.dataset.musim !== m) { dispatchEvent(new Event('tema')); if (document.documentElement.dataset.musim !== m) document.documentElement.dataset.musim = m; }
}
periksaSuasana();
setInterval(periksaSuasana, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) periksaSuasana(); });

// Bagikan alamat web. Isi planner tidak pernah ikut.
$('bagikan').addEventListener('click', async () => {
  const url = new URL(dasar, location.origin).href, text = 'Bedugin: jadwal imsak dan buka, planner, doa, kuis, dan game Ramadan. Gratis dan tanpa iklan.';
  try {
    if (navigator.share) { await navigator.share({ title: 'Bedugin', text, url }); return; }
    await navigator.clipboard.writeText(`${text} ${url}`);
    kabari('Alamat Bedugin disalin. Isi plannermu tidak ikut terkirim.');
  } catch (galat) { if (galat.name !== 'AbortError') kabari(`Bagikan alamat ini: ${url}`, true); }
});

// Pengingat di dalam halaman, selama Bedugin terbuka
function periksaAgenda() {
  const kini = Date.now(), sudah = simpanan.baca('diingatkan', []);
  for (const a of bacaPlanner().agenda) {
    const mulai = +mulaiAgenda(a), kunci = `${a.id}@${mulai}`;
    if (sudah.includes(kunci) || kini < mulai - a.ingat * 60000 || kini >= mulai) continue;
    simpanan.tulis('diingatkan', [...sudah.slice(-50), kunci]);
    kabari(`${a.judul} mulai pukul ${jam(new Date(mulai), a.zona)}${a.tempat ? ` di ${a.tempat}` : ''}.`, true);
    return;
  }
}
periksaAgenda();
setInterval(periksaAgenda, 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) periksaAgenda(); });

// Ajakan dukung: setelah lima hari pemakaian yang berbeda
const kotakAjakan = $('ajakan'), hariIni = new Date().toDateString(), hariPakai = simpanan.baca('hari-pakai', []);
if (!hariPakai.includes(hariIni)) simpanan.tulis('hari-pakai', [...hariPakai.slice(-9), hariIni]);
if (hariPakai.length >= 5 && Date.now() >= simpanan.baca('ajakan-lagi', 0)) kotakAjakan.hidden = false;
kotakAjakan.addEventListener('click', (e) => {
  const pilihan = e.target.closest('[data-pilih]')?.dataset.pilih;
  if (!pilihan) return;
  simpanan.tulis('ajakan-lagi', pilihan === 'nanti' ? Date.now() + 30 * 86400000 : Number.MAX_SAFE_INTEGER);
  kotakAjakan.hidden = true;
});

// Pasang sebagai aplikasi
let undangan;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); undangan = e; $('pasang').hidden = false; });
addEventListener('appinstalled', () => { $('pasang').hidden = true; });
$('pasang').addEventListener('click', () => undangan?.prompt());
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register(`${dasar}sw.js`, { scope: dasar }).catch(() => {});
