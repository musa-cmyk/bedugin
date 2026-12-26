import { periksaSoal, tautanPerbaikan, teksPerbaikan } from '../lib/kuis.mjs';
import situs from '../situs.mjs';
import { $, kabari } from './bantu.js';

const soal = new Map(JSON.parse($('data-soal').textContent).flatMap((t) => t.soal.map((s) => [s.id, { ...s, tema: t.nama, agama: t.agama }])));
const form = $('form-soal'), panel = $('panel-soal'), e = form.elements;
let pilihan;
function buka(id) {
  pilihan = soal.get(id);
  if (!pilihan) return;
  e.tanya.value = pilihan.tanya; e.benar.value = pilihan.pilihan[0]; [...e.salah].forEach((k, i) => { k.value = pilihan.pilihan[i + 1]; });
  e.tingkat.value = pilihan.tingkat; e.sumber.value = pilihan.sumber ?? ''; e.sumber.required = pilihan.agama; $('galat-soal').hidden = true;
  panel.showModal();
}
/** Mengembalikan perbaikan yang sah, atau null setelah menampilkan alasannya. */
function ambil() {
  const rapi = (k) => k.value.replace(/\s+/g, ' ').trim();
  const k = { lama: pilihan.baris, tingkat: e.tingkat.value, tanya: rapi(e.tanya), pilihan: [rapi(e.benar), ...[...e.salah].map(rapi)], sumber: rapi(e.sumber) };
  const sama = k.tingkat === pilihan.tingkat && k.tanya === pilihan.tanya && k.sumber === (pilihan.sumber ?? '') && k.pilihan.every((x, i) => x === pilihan.pilihan[i]);
  const kembar = [...soal.values()].some((s) => s.id !== pilihan.id && s.tanya === k.tanya), alasan = periksaSoal(k, pilihan.agama) || (sama ? 'Belum ada yang diubah.' : kembar ? 'Soal yang sama sudah ada.' : '');
  $('galat-soal').textContent = alasan; $('galat-soal').hidden = !alasan;
  return alasan ? null : k;
}
document.addEventListener('click', (x) => { const id = x.target.closest('[data-perbaiki]')?.dataset.perbaiki; if (id) buka(id); });
panel.addEventListener('click', (x) => { if (x.target === panel || x.target.closest('[data-tutup]')) panel.close(); });
form.addEventListener('submit', (x) => { x.preventDefault(); const k = ambil(); if (k) { open(tautanPerbaikan(situs.repo, k, pilihan.tema), '_blank', 'noopener'); panel.close(); kabari('Lanjutkan di tab GitHub yang terbuka.', true); } });
$('salin-soal').addEventListener('click', async () => {
  const k = ambil();
  if (!k) return;
  try { await navigator.clipboard.writeText(`Perbaikan soal Bedugin\n${teksPerbaikan(k, pilihan.tema)}`); panel.close(); kabari('Teks perbaikan disalin.'); } catch { $('galat-soal').textContent = 'Browser ini tidak mengizinkan penyalinan.'; $('galat-soal').hidden = false; }
});
$('cari-soal').addEventListener('input', (x) => {
  const kata = x.target.value.trim().toLowerCase(); let n = 0;
  for (const li of document.querySelectorAll('.tinjau li')) { const cocok = li.textContent.toLowerCase().includes(kata); li.hidden = !cocok; n += cocok; }
  for (const b of document.querySelectorAll('[data-bagian-soal]')) b.hidden = Boolean(kata) && !b.querySelector('li:not([hidden])');
  $('jumlah-soal').textContent = kata ? `${n} soal ditemukan` : '';
});
const dariAlamat = () => buka(location.hash.slice(1));
addEventListener('hashchange', dariAlamat); dariAlamat();
