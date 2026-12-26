/** Tiga permainan bersama. Setiap fungsi menggambar ke layar dan mengembalikan fungsi pembersih. */
import { kocok, peringkat, TINGKAT } from '../lib/kuis.mjs';
import { bingoBaru, cermatBaru, garisBingo, jawab, menyerah, POIN, sahkanBingo, SISI, soalBerikut, tandaiBingo, tekan, tumpukanKata } from '../lib/ramai.mjs';
import { $, el, ikon, kabari, pastikan } from './bantu.js';
import { meriah } from './meriah.js';
import { simpanan } from './simpanan.js';

const DATA = JSON.parse($('data-hiburan').textContent), DETIK_JAWAB = 10;
const getar = (p) => navigator.vibrate?.(p);
const centang = (nama, nilai, teks) => el('label', { class: 'cek' }, el('input', { type: 'checkbox', name: nama, value: nilai, checked: true }), el('span', { teks }));
const pilih = (judul, nama, isi) => el('label', { class: 'isi' }, judul, el('select', { name: nama }, isi.map(([v, t]) => el('option', { value: v, teks: t }))));
const tombol = (kelas, gambar, teks, aksi) => el('button', { type: 'button', class: `tombol ${kelas}`, onclick: aksi }, ikon(gambar), teks);
/** Layar penuh di atas halaman, dan menjaga layar tetap menyala selama dipakai. */
function panggung() {
  const p = el('div', { class: 'panggung', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Permainan', tabindex: '-1' }); let kunci = null, hidup = true;
  const nyala = () => { if (hidup && !document.hidden) navigator.wakeLock?.request('screen').then((k) => { if (hidup) kunci = k; else k.release(); }).catch(() => {}); };
  const luar = [...document.body.children].filter((x) => x.tagName !== 'DIALOG' && x.id !== 'kabar');
  document.body.append(p); document.documentElement.classList.add('kunci-gulir'); for (const x of luar) x.inert = true;
  document.addEventListener('visibilitychange', nyala); nyala(); p.focus();
  return { p, tutup() { hidup = false; document.removeEventListener('visibilitychange', nyala); kunci?.release().catch(() => {}); p.remove(); document.documentElement.classList.remove('kunci-gulir'); for (const x of luar) x.inert = false; } };
}
const papanHasil = (urut, satuan) => el('ol', { class: 'hasil' }, urut.map((t) => el('li', {}, el('span', { class: 'tempat-ke', teks: String(t.tempat) }), el('strong', { teks: t.nama }), el('span', { teks: `${t.skor} ${satuan}` }))));
const judulJuara = (urut) => { const j = urut.filter((t) => t.tempat === 1); return j.length === urut.length ? 'Semuanya seri' : `Juara: ${j.map((t) => t.nama).join(' dan ')}`; };

export function kata(layar) {
  let pentas = null, detak = null, tim, giliran, putaran, waktu, pilihan, tumpukan, sudah = [];
  const berhenti = () => { clearInterval(detak); pentas?.tutup(); pentas = null; };
  const form = el('form', { class: 'siap-main', onsubmit: (e) => { e.preventDefault(); mulai(); } },
    el('p', { teks: 'Satu orang memegang HP di dahi dengan layar menghadap teman. Teman setimnya memberi petunjuk tanpa menyebut katanya. Kalau tertebak, teman menekan Benar.' }),
    el('div', { class: 'baris-pilih' }, pilih('Jumlah tim', 'tim', [[2, '2 tim'], [3, '3 tim'], [4, '4 tim'], [1, 'Tanpa tim']]), pilih('Waktu', 'waktu', [[60, '60 detik'], [90, '90 detik'], [120, '2 menit']]), pilih('Putaran', 'putaran', [[1, '1 kali'], [2, '2 kali'], [3, '3 kali']])),
    el('fieldset', {}, el('legend', { teks: 'Kelompok kata' }), el('div', { class: 'cek-cek' }, DATA.kata.map((k) => centang('kata', k.id, k.nama)))),
    el('button', { class: 'tombol utama besar-tombol' }, ikon('play'), 'Mulai'));
  function mulai() {
    const d = new FormData(form); pilihan = d.getAll('kata');
    if (!pilihan.length) return kabari('Pilih paling sedikit satu kelompok kata.');
    const n = Number(d.get('tim')); tim = Array.from({ length: n }, (_, i) => ({ nama: n === 1 ? 'Kalian' : `Tim ${i + 1}`, skor: 0 })); waktu = Number(d.get('waktu')); putaran = Number(d.get('putaran')); giliran = 0;
    pentas = panggung(); siap();
  }
  const keluar = tombol('polos', 'x', 'Keluar', async () => { clearInterval(detak); if (await pastikan('Berhenti main?', 'Nilai permainan ini tidak disimpan.', 'Berhenti')) return berhenti(); siap(); });
  function siap() {
    const t = tim[giliran % tim.length];
    pentas.p.replaceChildren(el('p', { class: 'redup', teks: `Putaran ${Math.floor(giliran / tim.length) + 1} dari ${putaran}` }), el('h2', { teks: `Giliran ${t.nama}` }), el('p', { teks: 'Tempelkan HP di dahi, layar menghadap teman. Lebih enak kalau HP dimiringkan mendatar.' }), el('div', { class: 'tombol-tombol' }, tombol('utama besar-tombol', 'play', 'Siap', hitungMundur), keluar));
  }
  function hitungMundur() {
    let n = 3; const angka = el('strong', { class: 'angka-besar', role: 'timer', teks: '3' });
    pentas.p.replaceChildren(angka); clearInterval(detak);
    detak = setInterval(() => { n -= 1; if (n) angka.textContent = String(n); else { clearInterval(detak); main(); } }, 1000);
  }
  function main() {
    tumpukan = tumpukanKata(DATA.kata, pilihan, sudah);
    const hasil = [], akhir = Date.now() + waktu * 1000, kotak = el('strong', { class: 'kata-besar' }), jam = el('span', { class: 'sisa', role: 'timer' });
    let kini = null;
    const berikut = () => { kini = tumpukan.shift(); if (!kini) return selesai(); sudah = [...sudah.filter((k) => k !== kini), kini]; kotak.textContent = kini; kotak.style.setProperty('--huruf-terpanjang', Math.max(...kini.split(' ').map((x) => x.length))); return undefined; };
    const nilai = (benar) => { hasil.push([kini, benar]); getar(benar ? 60 : 15); berikut(); };
    const selesai = () => { clearInterval(detak); getar([200, 80, 200]); const benar = hasil.filter(([, b]) => b).length; tim[giliran % tim.length].skor += benar; ringkas(hasil, benar); };
    const detik = () => { const s = Math.ceil((akhir - Date.now()) / 1000); jam.textContent = String(Math.max(0, s)); jam.classList.toggle('mepet', s <= 10); if (s <= 0) selesai(); };
    pentas.p.replaceChildren(jam, kotak, el('div', { class: 'dua-tombol' }, el('button', { type: 'button', class: 'raksasa lewat', onclick: () => nilai(false) }, ikon('skip-forward'), 'Lewati'), el('button', { type: 'button', class: 'raksasa benar', onclick: () => nilai(true) }, ikon('check'), 'Benar')));
    clearInterval(detak); detak = setInterval(detik, 200); berikut(); detik();
  }
  function ringkas(hasil, benar) {
    const nama = tim[giliran % tim.length].nama; giliran += 1; const habis = giliran >= tim.length * putaran;
    pentas.p.replaceChildren(el('h2', { teks: `${nama} menebak ${benar} kata` }), hasil.length ? el('ul', { class: 'daftar-kata' }, hasil.map(([k, b]) => el('li', { class: b ? 'ya' : 'tidak' }, ikon(b ? 'check' : 'skip-forward'), el('span', { teks: k })))) : el('p', { teks: 'Belum ada kata yang tertebak.' }),
      el('div', { class: 'tombol-tombol' }, tombol('utama besar-tombol', 'arrow-right', habis ? 'Lihat hasil' : `Giliran ${tim[giliran % tim.length].nama}`, habis ? akhir : siap)));
  }
  function akhir() {
    const urut = peringkat(tim);
    pentas.p.replaceChildren(el('h2', { teks: tim.length === 1 ? `Kalian menebak ${tim[0].skor} kata` : judulJuara(urut) }), ...(tim.length > 1 ? [papanHasil(urut, 'kata')] : []), el('div', { class: 'tombol-tombol' }, tombol('utama', 'rotate-ccw', 'Main lagi', () => { for (const t of tim) t.skor = 0; giliran = 0; siap(); }), tombol('', 'arrow-left', 'Selesai', berhenti)));
  }
  layar.append(form);
  return berhenti;
}

export function cermat(layar) {
  let pentas = null, detak = null, nama, soal, ke, s;
  const berhenti = () => { clearInterval(detak); removeEventListener('keydown', papanTik); pentas?.tutup(); pentas = null; };
  const form = el('form', { class: 'siap-main', onsubmit: (e) => { e.preventDefault(); mulai(); } },
    el('p', { teks: `Dua tim duduk berhadapan dengan satu HP atau laptop di tengah. Soal dibacakan, lalu yang tercepat menekan tombolnya berhak menjawab. Benar dapat ${POIN.rebut} poin. Kalau salah, soal dilempar ke lawan untuk ${POIN.lempar} poin.` }),
    el('div', { class: 'baris-pilih' }, el('label', { class: 'isi' }, 'Tim kiri', el('input', { name: 'kiri', maxlength: 16, value: 'Tim Kurma', autocomplete: 'off' })), el('label', { class: 'isi' }, 'Tim kanan', el('input', { name: 'kanan', maxlength: 16, value: 'Tim Kolak', autocomplete: 'off' }))),
    el('div', { class: 'baris-pilih' }, pilih('Tingkat', 'tingkat', [['MSL', 'Campuran'], ...Object.entries(TINGKAT)]), pilih('Jumlah soal', 'jumlah', [[10, '10 soal'], [5, '5 soal'], [20, '20 soal']])),
    el('fieldset', {}, el('legend', { teks: 'Tema' }), el('div', { class: 'cek-cek' }, DATA.tema.map((t) => centang('tema', t.id, t.nama)))),
    el('p', { class: 'kecil redup', teks: 'Di laptop, tim kiri menekan tombol A dan tim kanan menekan tombol L.' }),
    el('button', { class: 'tombol utama besar-tombol' }, ikon('play'), 'Mulai'));
  function mulai() {
    const d = new FormData(form), tema = d.getAll('tema');
    if (!tema.length) return kabari('Pilih paling sedikit satu tema.');
    nama = [d.get('kiri').trim() || 'Tim kiri', d.get('kanan').trim() || 'Tim kanan'];
    soal = kocok(DATA.tema.filter((t) => tema.includes(t.id)).flatMap((t) => t.soal).filter((x) => d.get('tingkat').includes(x.tingkat))).slice(0, Number(d.get('jumlah'))).map((x) => { const p = kocok(x.pilihan); return { ...x, pilihan: p, kunci: p.indexOf(x.pilihan[0]) }; });
    ke = 0; s = cermatBaru(); pentas = panggung(); addEventListener('keydown', papanTik); gambar();
  }
  const papanTik = (e) => { if (document.querySelector('dialog[open]') || e.repeat) return; const t = { a: 0, l: 1 }[e.key.toLowerCase()]; if (t !== undefined && s.tahap === 'rebut') { e.preventDefault(); rebut(t); } };
  const rebut = (t) => { const b = tekan(s, t); if (b === s) return; s = b; getar(80); hitung(); gambar(); };
  function hitung() {
    clearInterval(detak); const akhir = Date.now() + DETIK_JAWAB * 1000;
    detak = setInterval(() => { const n = Math.ceil((akhir - Date.now()) / 1000), j = pentas?.p.querySelector('.sisa'); if (j) j.textContent = String(Math.max(0, n)); if (n <= 0) jawaban(null); }, 200);
  }
  function jawaban(i) { clearInterval(detak); s = jawab(s, i, soal[ke].kunci); getar(s.benar !== null ? 60 : 200); if (s.tahap === 'jawab') hitung(); gambar(); }
  function lanjut() { ke += 1; if (ke >= soal.length) return akhir(); s = soalBerikut(s); return gambar(); }
  function gambar() {
    const q = soal[ke], usai = s.tahap === 'selesai', pesan = usai ? (s.benar !== null ? `Benar! ${nama[s.benar]} dapat ${s.lempar ? POIN.lempar : POIN.rebut} poin.` : `Jawabannya: ${q.pilihan[q.kunci]}.`) + (q.sumber ? ` Sumber: ${q.sumber}.` : '') : s.tahap === 'jawab' ? `${s.lempar ? 'Dilempar. ' : ''}${nama[s.tim]} menjawab` : 'Tahu jawabannya? Tekan tombol timmu.';
    const bel = (t) => el('button', { type: 'button', class: `raksasa tim-${t}${s.tim === t && !usai ? ' aktif' : ''}`, disabled: s.tahap !== 'rebut', 'aria-label': `Tombol ${nama[t]}`, onpointerdown: (e) => { e.preventDefault(); rebut(t); }, onclick: () => rebut(t) }, ikon('hand'), el('span', { teks: nama[t] }), el('strong', { teks: String(s.skor[t]) }));
    pentas.p.replaceChildren(el('div', { class: 'atas-cermat' }, el('span', { class: 'redup', teks: `Soal ${ke + 1} dari ${soal.length} · ${TINGKAT[q.tingkat]}` }), tombol('polos', 'x', 'Keluar', async () => { clearInterval(detak); if (await pastikan('Berhenti main?', 'Nilai permainan ini tidak disimpan.', 'Berhenti')) return berhenti(); if (s.tahap === 'jawab') hitung(); return undefined; })),
      el('h2', { class: 'soal-cermat', teks: q.tanya }),
      el('div', { class: 'pilihan-jawaban' }, q.pilihan.map((t, i) => el('button', { type: 'button', class: `jawaban${usai && i === q.kunci ? ' benar' : s.salah.includes(i) ? ' salah' : ''}`, disabled: s.tahap !== 'jawab' || s.salah.includes(i), onclick: () => jawaban(i) }, usai && i === q.kunci && ikon('check'), s.salah.includes(i) && ikon('x'), el('span', { teks: t })))),
      el('div', { class: 'pesan-cermat' }, el('p', { role: 'status', teks: pesan }), s.tahap === 'jawab' && el('span', { class: 'sisa', role: 'timer', teks: String(DETIK_JAWAB) }), s.tahap === 'rebut' && tombol('', 'skip-forward', 'Tidak ada yang tahu', () => { s = menyerah(s); gambar(); }), usai && tombol('utama', 'arrow-right', ke + 1 < soal.length ? 'Soal berikutnya' : 'Lihat hasil', lanjut)),
      el('div', { class: 'dua-tombol' }, bel(0), bel(1)));
  }
  function akhir() {
    const urut = peringkat(nama.map((n, i) => ({ nama: n, skor: s.skor[i] })));
    pentas.p.replaceChildren(el('h2', { teks: judulJuara(urut) }), papanHasil(urut, 'poin'), el('div', { class: 'tombol-tombol' }, tombol('utama', 'rotate-ccw', 'Main lagi', () => { berhenti(); mulai(); }), tombol('', 'arrow-left', 'Selesai', berhenti)));
  }
  layar.append(form);
  return berhenti;
}

export function bingo(layar) {
  const daftar = DATA.bingo; let b = sahkanBingo(simpanan.baca('bingo', null), daftar) ?? bingoBaru(daftar);
  const simpan = () => simpanan.tulis('bingo', b), papan = el('div', { class: 'papan-bingo' }), status = el('p', { class: 'besar', role: 'status' }), panel = el('dialog', { class: 'panel-bingo', 'aria-labelledby': 'judul-bingo' });
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('[data-tutup]')) panel.close(); });
  function buka(id) {
    const d = daftar.find((x) => x.id === id), sudah = b.sudah.includes(id);
    panel.replaceChildren(el('div', { class: 'kepala-dialog' }, el('h2', { id: 'judul-bingo', teks: d.label }), el('button', { type: 'button', class: 'tombol-ikon', 'data-tutup': true, 'aria-label': 'Tutup' }, ikon('x'))), el('p', { teks: d.ket }),
      el('div', { class: 'tumpuk' }, tombol(sudah ? 'lebar' : 'utama lebar', sudah ? 'rotate-ccw' : 'check', sudah ? 'Belum jadi dilakukan' : 'Sudah dilakukan', () => { const lama = garisBingo(b).jumlah; b = tandaiBingo(b, id); simpan(); panel.close(); gambar(); papan.querySelector(`[data-id="${id}"]`)?.focus(); const kini = garisBingo(b).jumlah; if (kini > lama) { meriah(); getar([80, 40, 80]); kabari(kini === 2 * SISI + 2 ? 'Semua kotak penuh. Hebat, kalian menyelesaikannya!' : 'Bingo! Satu garis lagi penuh.', true); } })));
    panel.showModal();
  }
  function gambar() {
    const g = garisBingo(b);
    status.textContent = `${b.sudah.length} dari ${SISI * SISI} kebaikan${g.jumlah ? ` · ${g.jumlah} garis bingo` : ''}`;
    papan.replaceChildren(...b.kartu.map((id, i) => { const d = daftar.find((x) => x.id === id), sudah = b.sudah.includes(id); return el('button', { type: 'button', class: `kotak-bingo${sudah ? ' sudah' : ''}${g.kotak.includes(i) ? ' segaris' : ''}`, 'data-id': id, 'aria-label': `${d.label}${sudah ? ', sudah dilakukan' : ''}`, onclick: () => buka(id) }, ikon(sudah ? 'check' : d.ikon), el('span', { teks: d.label })); }));
  }
  simpan(); gambar();
  layar.append(el('div', { class: 'siap-main bingo' }, el('p', { class: 'jangan-cetak', teks: 'Kerjakan bersama sekeluarga selama Ramadan. Ketuk satu kotak untuk melihat tantangannya. Empat kotak segaris berarti bingo. Kartunya tersimpan di perangkat ini.' }), status, papan,
    el('div', { class: 'tombol-tombol jarak jangan-cetak' }, tombol('', 'printer', 'Cetak', () => print()), tombol('', 'rotate-ccw', 'Kartu baru', async () => { if (b.sudah.length && !await pastikan('Ganti kartu bingo?', 'Tanda pada kartu yang sekarang akan hilang.', 'Ganti')) return; b = bingoBaru(daftar); simpan(); gambar(); }))), panel);
  return () => { if (panel.open) panel.close(); };
}
