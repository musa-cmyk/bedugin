import assert from 'node:assert/strict';
import { test } from 'node:test';
import acuan from './acuan.mjs';
import kota from '../data/kota.json' with { type: 'json' };
import puncak from '../data/puncak.json' with { type: 'json' };
import { catatanTanggal, sorotan, susunan } from '../src/lib/beranda.mjs';
import { amalanSelesai, amalanUntuk, malamAkhir, musim, tanggalMalam } from '../src/lib/musim.mjs';
import { AMALAN_MALAM, plannerBaru, sahkan, teksRingkasan, ubahCatatan } from '../src/lib/planner.mjs';
import { saatDi } from '../src/lib/tanggal.mjs';
const b = kota.find((k) => k.id === 'boyolali'), P = acuan.pemerintah, d = (t, j) => saatDi(b.zona, t, j), m = (t, j, a = P) => musim(a, b, d(t, j)), n = (t, j, a = P) => malamAkhir(a, b, d(t, j));

test('suasana mulai magrib hari ke-20, bukan sebelumnya', () => { assert.equal(m('2027-02-27', '17:00'), ''); assert.equal(n('2027-02-27', '17:00'), null); assert.equal(m('2027-02-27', '19:00'), 'puncak'); assert.equal(m('2027-02-28', '10:00'), 'puncak'); assert.equal(m('2027-01-01', '20:00'), ''); });
test('malam berganti saat magrib', () => { assert.deepEqual([n('2027-02-27', '19:00').kini, n('2027-02-28', '03:00').kini, n('2027-02-28', '10:00').kini, n('2027-02-28', '20:00').kini], [21, 21, 22, 22]); assert.equal(n('2027-02-28', '10:00').malam, false); assert.equal(tanggalMalam(P, 21), '2027-02-28'); assert.deepEqual([n('2027-03-09', '10:00').kini, n('2027-03-09', '10:00').habis], [30, true]); });
test('Lebaran mulai malam takbiran dan selesai sesudah tujuh hari', () => {
  assert.equal(m('2027-03-09', '15:00'), 'puncak'); assert.equal(m('2027-03-09', '19:00'), 'lebaran'); assert.equal(m('2027-03-10', '09:00'), 'lebaran'); assert.equal(m('2027-03-16', '09:00'), 'lebaran'); assert.equal(m('2027-03-17', '09:00'), '');
  assert.equal(m('2027-03-08', '19:00'), 'puncak'); assert.equal(m('2027-03-08', '19:00', { ...P, lebaran: '2027-03-09' }), 'puncak', 'menunggu isbat'); assert.equal(m('2027-03-08', '19:00', acuan.muhammadiyah), 'lebaran');
});
test('amalan disesuaikan untuk anak dan yang sedang haid', () => {
  const id = (o, h) => amalanUntuk(puncak.amalan, o, h).map((a) => a.id); assert.deepEqual(id({ jenis: 'dewasa' }, true), ['doa', 'istigfar', 'sedekah', 'keluarga']); assert.ok(id({ jenis: 'anak' }).includes('bangun')); assert.ok(!id({ jenis: 'anak' }).includes('malam'));
  assert.deepEqual(puncak.amalan.map((a) => a.id).filter((a) => a !== 'tarawih').sort(), [...AMALAN_MALAM].sort()); for (const [t, s] of [...puncak.semangat, ...puncak.raya]) assert.ok(t && /^(QS|HR) .+\d$/.test(s), s);
});
test('amalan malam tersimpan, dan catatan aneh dibuang', () => {
  const p = ubahCatatan(plannerBaru(), 'p1', tanggalMalam(P, 21), { malam: ['doa', 'asing', 'doa'], tarawih: true }); assert.deepEqual(sahkan(p).catatan.p1['2027-02-28'], { tarawih: true, malam: ['doa'] }); assert.deepEqual(amalanSelesai(p.catatan.p1['2027-02-28']), ['tarawih', 'doa']); assert.match(teksRingkasan(p, 'p1', P), /1 malam terakhir diisi ibadah/); assert.doesNotMatch(teksRingkasan(plannerBaru(), 'p1', P), /malam terakhir/);
});
test('sesudah hari ke-30, Lebaran tidak lagi disebut perkiraan', () => { assert.equal(catatanTanggal({ ...P, mulaiPasti: true }, sorotan(P, b, d('2027-03-09', '19:00'))), ''); assert.match(catatanTanggal(P, sorotan(P, b, d('2027-03-09', '09:00'))), /perkiraan/); });
test('bagian khusus muncul di beranda', () => { assert.equal(susunan('ramadan', 'malam', 'puncak')[0], 'puncak'); assert.deepEqual(susunan('ramadan', 'sore', 'puncak').slice(0, 2), ['salat', 'puncak']); assert.equal(susunan('lebaran', 'siang', 'lebaran')[0], 'raya'); assert.ok(!susunan('ramadan', 'malam').includes('puncak')); });
