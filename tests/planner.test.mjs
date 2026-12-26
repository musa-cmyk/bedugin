import assert from 'node:assert/strict';
import { test } from 'node:test';
import acuan from './acuan.mjs';
import { aturOrang, dariCadangan, hapusAgenda, hapusOrang, keCadangan, plannerBaru, ringkasan, tambahAgenda, tambahOrang, tandaiHaid, teksRingkasan, ubahCatatan, ubahOrang } from '../src/lib/planner.mjs';
const P = acuan.pemerintah, eq = assert.deepEqual;
const isi = (p, id, o) => Object.entries(o).reduce((a, [t, c]) => ubahCatatan(a, id, t, c), p);

test('ringkasan dewasa menghitung hari yang perlu diganti', () => {
  const p = isi(plannerBaru(), 'p1', { '2027-02-08': { puasa: 'penuh', tarawih: true, tilawah: 4 }, '2027-02-09': { puasa: 'penuh', tilawah: 2 }, '2027-02-10': { puasa: 'tidak' } });
  eq(ringkasan(p, 'p1', P), { puasa: 2, setengah: 0, haid: 0, perluDiganti: 1, tarawih: 1, tilawah: 6 });
});
test('anak: setengah hari boleh, tidak ada hitungan mengganti', () => {
  const p = isi(tambahOrang(plannerBaru(), 'Adik', 'anak'), 'p2', { '2027-02-08': { puasa: 'setengah' }, '2027-02-09': { puasa: 'tidak' } });
  eq(ringkasan(p, 'p2', P), { puasa: 0, setengah: 1, haid: 0, perluDiganti: 0, tarawih: 0, tilawah: 0 });
  const d = ubahCatatan(p, 'p1', '2027-02-08', { puasa: 'setengah' }); assert.equal(d.catatan.p1?.['2027-02-08']?.puasa, undefined);
});
test('awal Ramadan bergeser: catatan lama tetap ada, tidak dihitung', () => {
  const p = isi(plannerBaru(), 'p1', { '2027-02-08': { puasa: 'penuh' }, '2027-02-09': { puasa: 'penuh' } });
  assert.equal(ringkasan(p, 'p1', { ...P, mulai: '2027-02-09' }).puasa, 1); assert.equal(p.catatan.p1['2027-02-08'].puasa, 'penuh');
});
test('orang: id tidak dipakai ulang, orang terakhir tidak bisa dihapus', () => {
  let p = tambahOrang(plannerBaru(), '  Kakak  ', 'dewasa'); assert.equal(p.aktif, 'p2'); assert.equal(p.orang[1].nama, 'Kakak');
  p = isi(p, 'p2', { '2027-02-08': { puasa: 'penuh' } }); p = hapusOrang(p, 'p2');
  assert.equal(p.catatan.p2, undefined); assert.equal(p.aktif, 'p1'); assert.equal(tambahOrang(p, 'Baru', 'anak').orang[1].id, 'p3');
  eq(hapusOrang(p, 'p1'), p); eq(tambahOrang(p, '   ', 'anak'), p);
});
test('target sendiri menempel pada id, bukan urutan', () => {
  let p = ubahOrang(plannerBaru(), 'p1', { target: [{ id: 't1', teks: 'Baca buku' }, { id: 't2', teks: 'Olahraga' }] });
  p = ubahCatatan(p, 'p1', '2027-02-08', { target: ['t2'] }); p = ubahOrang(p, 'p1', { target: [{ id: 't2', teks: 'Olahraga' }] });
  eq(p.catatan.p1['2027-02-08'].target, ['t2']);
});
test('cadangan bolak-balik', () => {
  let p = isi(tambahOrang(plannerBaru(), 'Adik', 'anak'), 'p2', { '2027-02-08': { puasa: 'setengah', salat: ['subuh'], kebaikan: 'Membantu ibu' } });
  p = tambahAgenda(p, { judul: 'Bukber', tanggal: '2027-02-14', jam: '17:30', zona: 'Asia/Jakarta', tempat: 'Rumah', ingat: 30 });
  eq(dariCadangan(keCadangan(p)), { ok: true, planner: p });
});
test('cadangan rusak atau asing ditolak', () => {
  const sah = JSON.parse(keCadangan(plannerBaru()));
  for (const t of ['{', '{}', 'null', '[]', JSON.stringify({ ...sah, versi: 2 }), JSON.stringify({ ...sah, aplikasi: 'wovenote' }), JSON.stringify({ ...sah, orang: [] }), JSON.stringify({ ...sah, orang: [{ id: '__proto__', nama: 'x', jenis: 'anak' }] })])
    eq(dariCadangan(t), { ok: false, pesan: 'Berkas ini bukan cadangan Bedugin atau sudah rusak. Datamu tidak diubah.' }, t);
});
test('isi cadangan yang aneh dibuang, sisanya selamat', () => {
  const sah = JSON.parse(keCadangan(plannerBaru()));
  const { planner } = dariCadangan(JSON.stringify({ ...sah, catatan: { p1: { '2027-02-08': { puasa: 'penuh', tilawah: -5, salat: ['subuh', 'aneh'] }, 'bukan-tanggal': {} }, p9: {} }, agenda: [{ judul: 'x' }, { id: 'a1', judul: 'Sah', tanggal: '2027-02-14', jam: '17:30', zona: 'Asia/Jakarta', tempat: '', ingat: 15 }] }));
  eq(planner.catatan, { p1: { '2027-02-08': { puasa: 'penuh', salat: ['subuh'] } } }); eq(planner.agenda.map((a) => a.judul), ['Sah']);
});
test('agenda berurutan menurut waktu dan bisa dihapus', () => {
  const a = (judul, tanggal, jam, zona = 'Asia/Jakarta') => ({ judul, tanggal, jam, zona, tempat: '', ingat: 15 });
  let p = [a('B', '2027-02-14', '17:30'), a('A', '2027-02-14', '17:00'), a('C', '2027-02-14', '18:00', 'Asia/Jayapura')].reduce(tambahAgenda, plannerBaru());
  eq(p.agenda.map((x) => x.judul), ['C', 'A', 'B']); p = hapusAgenda(p, p.agenda[0].id); eq(p.agenda.map((x) => x.judul), ['A', 'B']);
  eq(tambahAgenda(p, a('', '2027-02-14', '17:00')), p); eq(tambahAgenda(p, a('X', '2027-02-31', '17:00')), p);
});
test('nomor urut yang tidak wajar ditolak atau diperbaiki', () => {
  const sah = JSON.parse(keCadangan(plannerBaru()));
  const { planner } = dariCadangan(JSON.stringify({ ...sah, urut: 1e300 })); assert.equal(tambahOrang(planner, 'Baru', 'anak').orang[1].id, 'p2');
  assert.equal(dariCadangan(JSON.stringify({ ...sah, orang: [{ id: 'p99999999999999999999', nama: 'x', jenis: 'anak' }] })).ok, false);
});
test('teks ringkasan sesuai jenis planner', () => {
  const p = isi(tambahOrang(plannerBaru(), 'Adik', 'anak'), 'p2', { '2027-02-08': { puasa: 'setengah' } });
  assert.equal(teksRingkasan(p, 'p2', P), 'Puasa penuh 0 hari · setengah hari 1 kali'); assert.equal(teksRingkasan(p, 'p1', P), 'Puasa 0 hari · tarawih 0 malam · tilawah 0 halaman');
});
test('target khatam dan puasa pengganti tersimpan di cadangan', () => {
  let p = aturOrang(plannerBaru(), 'p1', { khatam: 2, diganti: 1 }); eq([p.orang[0].khatam, p.orang[0].diganti], [2, 1]); eq(dariCadangan(keCadangan(p)).planner, p);
  p = aturOrang(p, 'p1', { khatam: 99, diganti: -3 }); eq([p.orang[0].khatam, p.orang[0].diganti], [undefined, undefined]);
});
test('haid dicatat per hari atau beberapa hari, dan masuk hitungan yang perlu diganti', () => {
  let p = ubahOrang(plannerBaru(), 'p1', { perempuan: true }); assert.equal(p.orang[0].perempuan, true);
  p = isi(p, 'p1', { '2027-02-08': { puasa: 'penuh', salat: ['subuh'] }, '2027-02-13': { puasa: 'tidak' } }); p = tandaiHaid(p, 'p1', '2027-02-09', '2027-02-12');
  const r = ringkasan(p, 'p1', P); eq([r.haid, r.perluDiganti, r.puasa], [4, 5, 1]); assert.match(teksRingkasan(p, 'p1', P), /haid 4 hari · perlu diganti 5 hari$/);
  eq(dariCadangan(keCadangan(p)).planner, p); eq(tandaiHaid(p, 'p1', '2027-02-12', '2027-02-09'), p); eq(tandaiHaid(p, 'p1', '2027-02-09', '2027-09-09'), p);
  p = ubahOrang(p, 'p1', { perempuan: false }); assert.equal(p.orang[0].perempuan, undefined); assert.equal(ringkasan(p, 'p1', P).haid, 4);
});
test('anak perempuan yang sudah haid: hari haid tetap diganti', () => {
  let p = tambahOrang(plannerBaru(), 'Adik', 'anak', true); assert.equal(p.orang[1].perempuan, true); p = isi(p, 'p2', { '2027-02-08': { puasa: 'haid' }, '2027-02-09': { puasa: 'tidak' } });
  assert.equal(ringkasan(p, 'p2', P).perluDiganti, 1);
});
