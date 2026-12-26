import { bolehTampil, mendatang } from '../lib/acara.mjs';
import { jam } from '../lib/salat.mjs';
import { singkatanZona, tanggalDi, teksTanggal } from '../lib/tanggal.mjs';
import { $, el, ikon, pengaturan } from './bantu.js';
import { bukaGame, gambarRekor, tutupGame } from './game.js';
import { ingatkan } from './ingatkan.js';
import { pasangKuis } from './kuis.js';
import { simpanan } from './simpanan.js';
import { pasangTab } from './tab.js';

const { tema, acara } = JSON.parse($('data-hiburan').textContent), { kota } = pengaturan();
pasangKuis(tema);

// Nonton
let anak = simpanan.baca('mode-anak', false) === true;
function gambarNonton() {
  $('mode-anak').setAttribute('aria-pressed', String(anak)); $('ket-anak').hidden = !anak;
  for (const li of document.querySelectorAll('[data-usia]')) li.hidden = !bolehTampil(li.dataset.usia, anak);
  for (const d of document.querySelectorAll('[data-jenis]')) d.hidden = !d.querySelector('[data-usia]:not([hidden])');
  const tampil = mendatang(acara, Date.now()).filter((a) => bolehTampil(a.usia, anak)).slice(0, 30);
  $('daftar-acara').replaceChildren(...(tampil.length ? tampil.map((a) => {
    const mulai = new Date(a.mulai), waktu = `${teksTanggal(tanggalDi(kota.zona, mulai), { weekday: 'long', day: 'numeric', month: 'long' })}, ${jam(mulai, kota.zona)} ${singkatanZona(kota.zona)}`;
    return el('li', {}, el('div', {}, el('strong', { teks: a.judul }), el('span', { teks: `${waktu} · ${a.stasiun}` })),
      a.mulai > Date.now() ? el('button', { type: 'button', class: 'tombol', 'aria-label': `Ingatkan aku: ${a.judul}`, onclick: () => ingatkan({ id: a.id, judul: a.judul, mulai, durasi: 60, tempat: a.stasiun, link: a.link, ingat: 10 }, `${waktu} di ${a.stasiun}.`) }, ikon('bell-plus'), 'Ingatkan aku') : el('span', { class: 'redup', teks: 'Sedang tayang' }),
      el('a', { class: 'tombol', href: a.link, target: '_blank', rel: 'noopener', 'aria-label': `Tonton ${a.judul}` }, ikon('external-link'), 'Tonton'));
  }) : [el('li', { class: 'redup', teks: acara.length ? 'Tidak ada acara berikutnya di jadwal.' : 'Jadwal acara Ramadan 2027 belum diumumkan stasiun TV. Nanti tampil di sini, lengkap dengan pengingat.' })]));
}
$('mode-anak').addEventListener('click', () => { anak = !anak; simpanan.tulis('mode-anak', anak); gambarNonton(); });
gambarNonton(); setInterval(gambarNonton, 60000);

// Game
$('pilih-game').addEventListener('click', (e) => { const g = e.target.closest('[data-game]')?.dataset.game; if (g) bukaGame(g); });
addEventListener('bagian', (e) => { if (e.detail !== 'main') tutupGame(); });
gambarRekor();
pasangTab();
