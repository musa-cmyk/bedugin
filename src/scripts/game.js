import { alamat, gambar, NAMA, pemandangan } from '../lib/gambar-main.mjs';
import { acakPuzzle, geser, kartuPasangan, selesai } from '../lib/main.mjs';
import { $, el, ikon } from './bantu.js';
import { bingo, cermat, kata } from './ramai.js';
import { simpanan } from './simpanan.js';

const layar = $('layar-game');
let berhenti = null;
const rekor = () => simpanan.baca('rekor', {}) ?? {};
const SATUAN = { takjil: 'poin', kartu: 'langkah', ketupat: 'langkah' };
export function gambarRekor() { const r = rekor(); for (const s of document.querySelectorAll('[data-rekor]')) { const n = r[s.dataset.rekor]; s.textContent = Number.isFinite(n) ? `Terbaik: ${n} ${SATUAN[s.dataset.rekor]}` : ''; } }
/** Menyimpan nilai terbaik. Mengembalikan true bila rekor baru. */
function catatRekor(id, n, besarLebihBaik) {
  const r = rekor(), lama = r[id];
  if (Number.isFinite(lama) && (besarLebihBaik ? n <= lama : n >= lama)) return false;
  simpanan.tulis('rekor', { ...r, [id]: n }); gambarRekor(); return true;
}
export function tutupGame() { berhenti?.(); berhenti = null; layar.hidden = true; layar.replaceChildren(); $('pilih-game').hidden = false; }
export function bukaGame(id) { tutupGame(); $('pilih-game').hidden = true; layar.hidden = false; ({ takjil, kartu, ketupat, ...BERSAMA })[id](); $('j-main').scrollIntoView({ block: 'start' }); }
const kepala = (judul, status) => el('div', { class: 'kepala-game' }, el('button', { type: 'button', class: 'tombol', onclick: tutupGame }, ikon('arrow-left'), 'Semua game'), el('h3', { teks: judul }), status);
const ulangi = (id) => el('button', { type: 'button', class: 'tombol utama', onclick: () => bukaGame(id) }, ikon('rotate-ccw'), 'Main lagi');
const bersama = (judul, main) => () => { layar.replaceChildren(kepala(judul)); berhenti = main(layar); };
const BERSAMA = { kata: bersama('Tebak Kata', kata), cermat: bersama('Cerdas Cermat', cermat), bingo: bersama('Bingo Kebaikan', bingo) };
const usai = (teks, id) => { const h = el('p', { class: 'besar', role: 'status', teks }); return el('div', { class: 'usai' }, h, ulangi(id)); };

function kartu() {
  const isi = kartuPasangan(Object.keys(NAMA), 6), status = el('p', { role: 'status', teks: '0 langkah' });
  let buka = [], langkah = 0, cocok = 0, jeda;
  const muka = (i, terlihat) => { const b = tombol[i]; b.replaceChildren(terlihat ? el('img', { src: alamat(gambar(isi[i])), alt: '' }) : ''); b.classList.toggle('terbuka', terlihat); b.setAttribute('aria-label', terlihat ? `Kartu ${i + 1}, ${NAMA[isi[i]]}` : `Kartu ${i + 1}, tertutup`); };
  const tutupDua = () => { clearTimeout(jeda); for (const i of buka) muka(i, false); buka = []; };
  const tombol = isi.map((_, i) => el('button', { type: 'button', class: 'kartu', onclick: () => {
    if (tombol[i].classList.contains('terbuka')) return;
    if (buka.length === 2) tutupDua();
    muka(i, true); buka.push(i);
    if (buka.length < 2) return;
    langkah += 1; status.textContent = `${langkah} langkah`;
    if (isi[buka[0]] !== isi[buka[1]]) { jeda = setTimeout(tutupDua, 1100); return; }
    for (const j of buka) tombol[j].classList.add('cocok');
    buka = []; cocok += 1;
    if (cocok === isi.length / 2) layar.append(usai(`Selesai dalam ${langkah} langkah.${catatRekor('kartu', langkah, false) ? ' Rekor baru!' : ''}`, 'kartu'));
  } }));
  berhenti = () => clearTimeout(jeda);
  layar.replaceChildren(kepala('Cocokkan Kartu', status), el('div', { class: 'papan-kartu' }, tombol));
  isi.forEach((_, i) => muka(i, false));
}

function ketupat() {
  const n = 3, latar = `url("${alamat(pemandangan)}")`, status = el('p', { role: 'status', teks: '0 langkah' }), papan = el('div', { class: 'papan-puzzle' });
  let p = acakPuzzle(n), langkah = 0, habis = false;
  const potongan = Array.from({ length: n * n - 1 }, (_, k) => { const b = el('button', { type: 'button', class: 'potongan', onclick: () => jalan(p.indexOf(k + 1)) }, el('span', { teks: String(k + 1) })); b.style.backgroundImage = latar; b.style.backgroundPosition = `${((k % n) / (n - 1)) * 100}% ${(Math.floor(k / n) / (n - 1)) * 100}%`; return b; });
  papan.append(...potongan);
  function gambarPapan() { potongan.forEach((b, k) => { const i = p.indexOf(k + 1); b.style.translate = `${(i % n) * 100}% ${Math.floor(i / n) * 100}%`; b.setAttribute('aria-label', `Potongan ${k + 1}, baris ${Math.floor(i / n) + 1} kolom ${(i % n) + 1}`); }); }
  function jalan(i) {
    if (habis) return;
    const baru = geser(p, i, n);
    if (baru === p) return;
    p = baru; langkah += 1; status.textContent = `${langkah} langkah`; gambarPapan();
    if (selesai(p)) { habis = true; papan.classList.add('utuh'); papan.style.backgroundImage = latar; layar.append(usai(`Ketupatnya utuh dalam ${langkah} langkah.${catatRekor('ketupat', langkah, false) ? ' Rekor baru!' : ''}`, 'ketupat')); }
  }
  gambarPapan();
  layar.replaceChildren(kepala('Susun Ketupat', status), el('p', { class: 'redup', teks: 'Ketuk potongan di sebelah kotak kosong. Urutannya 1 sampai 8, kotak kosong di kanan bawah.' }), el('div', { class: 'puzzle' }, papan, el('img', { class: 'contoh', src: alamat(pemandangan), alt: 'Contoh gambar yang utuh' })));
}

function takjil() {
  const L = 360, T = 480, LAMA = 45, status = el('p', { teks: '' }), kanvas = el('canvas', { class: 'kanvas', tabindex: '0', role: 'img', 'aria-label': 'Arena Tangkap Takjil. Geser jari atau tekan panah kiri dan kanan untuk menggerakkan keranjang.' });
  const skala = Math.min(devicePixelRatio || 1, 2), c = kanvas.getContext('2d'); kanvas.width = L * skala; kanvas.height = T * skala;
  const muat = (id) => { const g = new Image(); g.src = alamat(gambar(id)); return g; }, takjilan = ['kurma', 'kolak', 'es', 'nastar', 'ketupat'].map((id) => ({ g: muat(id), nilai: 10 })), cabai = { g: muat('cabai'), nilai: -1 };
  let benda = [], x = L / 2, arah = 0, skor = 0, nyawa = 3, sisa = LAMA, muncul = 0, akhir = 0, bingkai, jalan = false;
  const tutup = el('div', { class: 'tutup-kanvas' }), tombolJeda = el('button', { type: 'button', class: 'tombol', hidden: true, onclick: () => jeda() }, ikon('pause'), 'Jeda');
  const tulis = () => { status.textContent = `${skor} poin · nyawa ${nyawa} · ${Math.ceil(sisa)} detik`; };
  function gambarArena() {
    c.setTransform(skala, 0, 0, skala, 0, 0); c.fillStyle = '#1C2150'; c.fillRect(0, 0, L, T); c.fillStyle = '#2F7F5C'; c.fillRect(0, T - 34, L, 34);
    for (const b of benda) if (b.g.complete) c.drawImage(b.g, b.x - 23, b.y - 23, 46, 46);
    c.fillStyle = '#A5652A'; c.beginPath(); c.moveTo(x - 42, T - 66); c.lineTo(x + 42, T - 66); c.lineTo(x + 31, T - 24); c.lineTo(x - 31, T - 24); c.fill(); c.fillStyle = '#FFC53D'; c.fillRect(x - 46, T - 72, 92, 11);
    c.strokeStyle = '#7A4518'; c.lineWidth = 3; c.beginPath(); for (const d of [-20, 0, 20]) { c.moveTo(x + d, T - 60); c.lineTo(x + d * .8, T - 26); } c.moveTo(x - 38, T - 45); c.lineTo(x + 38, T - 45); c.stroke();
  }
  function maju(kini) {
    if (!jalan) return;
    const d = Math.min((kini - akhir) / 1000, .05); akhir = kini; sisa -= d; muncul -= d;
    const cepat = 1 + (LAMA - sisa) / LAMA;
    if (muncul <= 0) { benda.push({ ...(Math.random() < .25 ? cabai : takjilan[Math.floor(Math.random() * takjilan.length)]), x: 28 + Math.random() * (L - 56), y: -24 }); muncul = .85 / cepat; }
    x = Math.min(L - 46, Math.max(46, x + arah * 330 * d));
    benda = benda.filter((b) => {
      const lama = b.y; b.y += 150 * cepat * d;
      if (lama < T - 60 && b.y >= T - 82 && Math.abs(b.x - x) < 54) { if (b.nilai > 0) skor += b.nilai; else { nyawa -= 1; navigator.vibrate?.(120); } return false; }
      return b.y < T + 24;
    });
    tulis(); gambarArena();
    if (sisa <= 0 || nyawa <= 0) return tamat();
    bingkai = requestAnimationFrame(maju);
  }
  function mulai() { jalan = true; akhir = performance.now(); tutup.hidden = true; tombolJeda.hidden = false; kanvas.focus({ preventScroll: true }); bingkai = requestAnimationFrame(maju); }
  function jeda() { if (!jalan) return; jalan = false; arah = 0; cancelAnimationFrame(bingkai); tombolJeda.hidden = true; tutup.replaceChildren(el('p', { class: 'besar', teks: 'Jeda' }), el('button', { type: 'button', class: 'tombol utama', onclick: mulai }, ikon('play'), 'Lanjut')); tutup.hidden = false; }
  function tamat() { jalan = false; tombolJeda.hidden = true; tutup.replaceChildren(el('p', { class: 'besar', role: 'status', teks: `${nyawa <= 0 ? 'Kepedasan!' : 'Waktu berbuka!'} ${skor} poin.${skor && catatRekor('takjil', skor, true) ? ' Rekor baru!' : ''}` }), ulangi('takjil')); tutup.hidden = false; }
  const ikut = (e) => { const k = kanvas.getBoundingClientRect(); x = Math.min(L - 46, Math.max(46, ((e.clientX - k.left) / k.width) * L)); };
  kanvas.addEventListener('pointerdown', (e) => { kanvas.setPointerCapture(e.pointerId); ikut(e); }); kanvas.addEventListener('pointermove', ikut);
  const tekan = (e) => { if (!jalan || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; e.preventDefault(); const a = e.key === 'ArrowLeft' ? -1 : 1; if (e.type === 'keydown') arah = a; else if (arah === a) arah = 0; };
  const sembunyi = () => { if (document.hidden) jeda(); };
  addEventListener('keydown', tekan); addEventListener('keyup', tekan); document.addEventListener('visibilitychange', sembunyi);
  berhenti = () => { jalan = false; cancelAnimationFrame(bingkai); removeEventListener('keydown', tekan); removeEventListener('keyup', tekan); document.removeEventListener('visibilitychange', sembunyi); };
  tutup.append(el('p', { class: 'besar', teks: 'Tangkap takjil, hindari cabai' }), el('p', { teks: 'Geser jari di arena, atau pakai panah kiri dan kanan.' }), el('button', { type: 'button', class: 'tombol utama', onclick: mulai }, ikon('play'), 'Mulai'));
  layar.replaceChildren(kepala('Tangkap Takjil', status), el('div', { class: 'arena' }, kanvas, tutup), tombolJeda); tulis(); gambarArena();
}
