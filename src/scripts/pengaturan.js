import acuan from '../../data/tanggal.json';
import { dariCadangan, keCadangan } from '../lib/planner.mjs';
import { tanggalDi, tambahHari, teksTanggal } from '../lib/tanggal.mjs';
import { $, aturPengaturan, bacaPlanner, kabari, pastikan, pengaturan, tulisPlanner, unduh } from './bantu.js';
import { simpanan } from './simpanan.js';

const p = pengaturan(), pendek = { day: 'numeric', month: 'long' };
if (p.sudahPilih) $('pilih-kota').value = p.kota.id;
const simpan = (ubahan, pesan) => kabari(aturPengaturan(ubahan) ? pesan : 'Pilihan tidak bisa disimpan di browser ini.');
$('pilih-kota').addEventListener('change', (e) => simpan({ kota: e.target.value }, `Kota diganti ke ${e.target.selectedOptions[0].textContent}.`));
for (const s of document.querySelectorAll('[data-acuan]')) { const a = acuan[s.dataset.acuan]; s.textContent = `${teksTanggal(a.mulai, pendek)} sampai ${teksTanggal(tambahHari(a.lebaran, -1), pendek)}${a.mulaiPasti && a.lebaranPasti ? '' : ', perkiraan'}`; }
for (const r of document.querySelectorAll('[name="acuan"]')) { r.checked = r.value === p.jenis; r.addEventListener('change', () => simpan({ acuan: r.value }, 'Acuan tanggal diganti.')); }

const gambarTema = () => { for (const b of document.querySelectorAll('[data-pilih-tema]')) b.setAttribute('aria-pressed', String(b.dataset.pilihTema === (simpanan.baca('tema', '') || ''))); };
$('pilih-tema').addEventListener('click', (e) => { const b = e.target.closest('[data-pilih-tema]'); if (!b) return; simpanan.tulis('tema', b.dataset.pilihTema || null); dispatchEvent(new Event('tema')); gambarTema(); });
gambarTema();
const gambarHias = () => { for (const b of document.querySelectorAll('[data-pilih-hias]')) b.setAttribute('aria-pressed', String(b.dataset.pilihHias === simpanan.baca('hias', ''))); };
$('pilih-hias').addEventListener('click', (e) => { const b = e.target.closest('[data-pilih-hias]'); if (!b) return; simpanan.tulis('hias', b.dataset.pilihHias || null); dispatchEvent(new Event('tema')); gambarHias(); });
gambarHias();

$('simpan-cadangan').addEventListener('click', () => unduh(`bedugin-${tanggalDi(pengaturan().kota.zona, new Date())}.json`, keCadangan(bacaPlanner()), 'application/json'));
$('pulihkan').addEventListener('click', () => $('berkas').click());
$('berkas').addEventListener('change', async (e) => {
  const berkas = e.target.files[0];
  e.target.value = '';
  if (!berkas) return;
  const hasil = berkas.size > 5e6 ? dariCadangan('') : dariCadangan(await berkas.text());
  if (!hasil.ok) return kabari(hasil.pesan, true);
  const nama = hasil.planner.orang.map((o) => o.nama).join(', ');
  if (await pastikan('Ganti isi planner?', `Cadangan ini berisi planner ${nama}. Isi planner di perangkat ini akan diganti seluruhnya.`, 'Ganti') && tulisPlanner(hasil.planner)) kabari('Planner sudah dipulihkan.');
});
