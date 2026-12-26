import { peringkat, susunRonde, TINGKAT } from '../lib/kuis.mjs';
import { $, bacaPlanner, el, ikon, kabari, pastikan } from './bantu.js';

const BATAS = 6;
export function pasangKuis(tema) {
  const siap = $('siap-kuis'), layar = $('layar-kuis');
  const barisPemain = (nama, tingkat) => el('div', { class: 'baris-pemain' }, el('input', { maxlength: 20, value: nama, 'aria-label': 'Nama pemain', autocomplete: 'off', required: true }),
    el('select', { 'aria-label': 'Tingkat soal' }, Object.entries(TINGKAT).map(([k, t]) => el('option', { value: k, selected: k === tingkat, teks: t }))),
    el('button', { type: 'button', class: 'tombol-ikon', 'aria-label': 'Hapus pemain', title: 'Hapus pemain', onclick: (e) => { e.currentTarget.parentElement.remove(); aturTombol(); } }, ikon('x')));
  function aturTombol() { const n = $('pemain').children.length; $('tambah-pemain').disabled = n >= BATAS; for (const b of $('pemain').querySelectorAll('button')) b.disabled = n < 2; }
  const awal = bacaPlanner().orang.slice(0, 4).map((o) => barisPemain(o.nama.slice(0, 20), o.jenis === 'anak' ? 'M' : 'S'));
  $('pemain').append(...awal); aturTombol();
  $('tambah-pemain').addEventListener('click', () => { const b = barisPemain(`Pemain ${$('pemain').children.length + 1}`, 'M'); $('pemain').append(b); aturTombol(); b.firstElementChild.select(); });

  let ronde, pemain, ke;
  const selesaiKuis = () => { layar.hidden = true; siap.hidden = false; $('j-kuis').scrollIntoView({ block: 'start' }); };
  const papan = (aktif) => el('ol', { class: 'papan', 'aria-label': 'Nilai' }, pemain.map((p, i) => el('li', { class: i === aktif && 'giliran' }, el('span', { teks: p.nama }), el('strong', { teks: String(p.skor) }))));
  function mulai() {
    pemain = [...$('pemain').children].map((b) => ({ nama: b.querySelector('input').value.trim() || 'Pemain', tingkat: b.querySelector('select').value, skor: 0 }));
    const pilihan = new FormData(siap).getAll('tema'), jumlah = Number(siap.elements.jumlah.value);
    if (!pilihan.length) return kabari('Pilih paling sedikit satu tema.');
    ronde = susunRonde({ tema: tema.filter((t) => pilihan.includes(t.id)), pemain, jumlah }); ke = 0;
    if (ronde.length < jumlah * pemain.length) kabari(`Soal di tema ini hanya cukup untuk ${ronde.length / pemain.length} soal per pemain.`);
    siap.hidden = true; layar.hidden = false; soal();
  }
  function soal() {
    const s = ronde[ke], p = pemain[s.pemain], umpan = el('p', { class: 'umpan', role: 'status' }), lanjut = el('button', { type: 'button', class: 'tombol utama besar-tombol', hidden: true, onclick: () => { ke += 1; if (ke < ronde.length) soal(); else akhir(); } }, ke + 1 < ronde.length ? 'Lanjut' : 'Lihat hasil', ikon('arrow-right'));
    const jawaban = s.pilihan.map((t, i) => el('button', { type: 'button', class: 'jawaban', onclick: () => {
      const benar = i === s.benar;
      if (benar) p.skor += 10;
      jawaban.forEach((b, j) => { b.disabled = true; if (j === s.benar) { b.classList.add('benar'); b.prepend(ikon('check')); } else if (j === i) { b.classList.add('salah'); b.prepend(ikon('x')); } });
      umpan.textContent = `${benar ? 'Benar, tambah 10 poin.' : `Jawabannya: ${s.pilihan[s.benar]}.`}${s.sumber ? ` Sumber: ${s.sumber}.` : ''}`;
      layar.querySelector('.papan').replaceWith(papan(s.pemain)); lanjut.hidden = false; keliru.hidden = false; lanjut.focus();
    } }, el('span', { teks: t })));
    const keliru = el('a', { class: 'tombol polos', hidden: true, target: '_blank', rel: 'noopener', href: `${document.body.dataset.dasar}tinjau/#${s.id}` }, ikon('pencil'), 'Soal ini keliru');
    const tanya = el('h3', { class: 'tanya', tabindex: '-1', teks: s.tanya });
    layar.replaceChildren(papan(s.pemain), el('p', { class: 'redup', teks: `Giliran ${p.nama} · soal ${Math.floor(ke / pemain.length) + 1} dari ${ronde.length / pemain.length} · ${TINGKAT[s.tingkat]}` }), tanya, el('div', { class: 'pilihan-jawaban' }, jawaban), umpan,
      el('div', { class: 'tombol-tombol' }, lanjut, el('button', { type: 'button', class: 'tombol polos', onclick: async () => { if (await pastikan('Berhenti main?', 'Nilai permainan ini tidak disimpan.', 'Berhenti')) selesaiKuis(); } }, ikon('x'), 'Berhenti'), keliru));
    tanya.focus({ preventScroll: true }); $('j-kuis').scrollIntoView({ block: 'start' });
  }
  function akhir() {
    const urut = peringkat(pemain), juara = urut.filter((p) => p.tempat === 1), judul = pemain.length === 1 ? `Nilaimu ${pemain[0].skor}` : juara.length === pemain.length ? 'Semuanya seri' : `Juara: ${juara.map((p) => p.nama).join(' dan ')}`;
    const h = el('h3', { class: 'tanya', tabindex: '-1', teks: judul });
    layar.replaceChildren(h, el('ol', { class: 'hasil' }, urut.map((p) => el('li', {}, el('span', { class: 'tempat-ke', teks: String(p.tempat) }), el('strong', { teks: p.nama }), el('span', { teks: `${p.skor} dari ${(ronde.length / pemain.length) * 10}` })))),
      el('div', { class: 'tombol-tombol' }, el('button', { type: 'button', class: 'tombol utama', onclick: mulai }, ikon('rotate-ccw'), 'Main lagi'), el('button', { type: 'button', class: 'tombol', onclick: selesaiKuis }, ikon('arrow-left'), 'Ganti pemain')));
    h.focus({ preventScroll: true });
  }
  siap.addEventListener('submit', (e) => { e.preventDefault(); mulai(); });
}
