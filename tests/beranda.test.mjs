import assert from 'node:assert/strict';
import { test } from 'node:test';
import acuan from './acuan.mjs';
import kota from '../data/kota.json' with { type: 'json' };
import { catatanTanggal, doaSekarang, sorotan, susunan, tanggalTarawih, waktuHari } from '../src/lib/beranda.mjs';
import { waktuSalat } from '../src/lib/salat.mjs';
import { saatDi } from '../src/lib/tanggal.mjs';
const b = kota.find((k) => k.id === 'boyolali'), P = acuan.pemerintah;
const s = (t, j, a = P) => sorotan(a, b, saatDi(b.zona, t, j));

test('batas waktu hari', () => { const w = waktuSalat(b, '2027-02-08'); assert.deepEqual([new Date(w.subuh - 1), w.subuh, w.asar, w.magrib].map((x) => waktuHari(w, x)), ['sahur', 'siang', 'sore', 'malam']); });
test('susunan beranda', () => {
  assert.equal(susunan('sebelum', 'siang')[0], 'persiapan'); assert.equal(susunan('ramadan', 'siang')[0], 'planner'); assert.equal(susunan('ramadan', 'malam')[0], 'planner');
  for (const w of ['sahur', 'sore']) assert.equal(susunan('ramadan', w)[0], 'salat');
  assert.equal(susunan('lebaran', 'siang')[0], 'lebaran');
});
test('sorotan sebelum, selama, dan sesudah Ramadan', () => {
  assert.deepEqual([s('2026-12-23', '14:00').label, s('2026-12-23', '14:00').angka], ['Menuju Ramadan', '47 hari']);
  assert.equal(s('2027-02-08', '17:28').label, 'Menuju buka'); assert.equal(s('2027-02-08', '17:28').angka, '39 menit');
  assert.equal(s('2027-02-08', '17:28').judul, 'Ramadan hari ke-1');
  assert.match(s('2027-02-08', '20:00').kalimat, /Tarawih malam ke-2/); assert.equal(s('2027-02-08', '20:00').label, 'Menuju imsak');
});
test('malam pertama tarawih dan malam Lebaran', () => {
  const M = { ...P, mulaiPasti: true }; assert.match(s('2027-02-07', '19:00', M).kalimat, /Tarawih malam ke-1/); assert.equal(s('2027-02-07', '19:00', M).label, 'Menuju imsak'); assert.equal(s('2027-02-07', '19:00', M).judul, 'Besok puasa pertama');
  const l = s('2027-03-09', '19:00', { ...P, lebaranPasti: true }); assert.equal(l.label, 'Malam takbiran'); assert.doesNotMatch(l.kalimat, /Tarawih/);
  assert.equal(s('2027-03-10', '09:00').judul, 'Selamat Idulfitri'); assert.equal(s('2027-04-10', '09:00').label, 'Ramadan 1448 H');
});
test('tarawih dicatat pada hari puasa yang mengikutinya', () => {
  const t = (hari, jam) => tanggalTarawih(P, b, saatDi(b.zona, hari, jam));
  assert.equal(t('2027-02-07', '12:00'), null); assert.equal(t('2027-02-07', '20:00'), '2027-02-08');
  assert.equal(t('2027-02-10', '10:00'), '2027-02-10'); assert.equal(t('2027-02-10', '20:00'), '2027-02-11');
  assert.equal(t('2027-02-11', '00:30'), '2027-02-11'); assert.equal(t('2027-03-09', '20:00'), null);
});
test('malam ke-29 menunggu isbat, tidak memastikan puasa atau Lebaran', () => {
  for (const lebaran of ['2027-03-10', '2027-03-09']) { const m = s('2027-03-08', '19:00', { ...P, lebaran }); assert.equal(m.label, 'Sidang isbat', lebaran); assert.match(m.kalimat, /besok masih puasa atau sudah Lebaran/); assert.doesNotMatch(m.kalimat, /Tarawih malam/); }
  assert.match(s('2027-03-08', '19:00', { ...P, lebaranPasti: true }).kalimat, /Tarawih malam ke-30/);
  assert.equal(s('2027-03-08', '19:00', acuan.muhammadiyah).label, 'Malam takbiran');
  assert.equal(s('2027-03-07', '19:00').label, 'Menuju imsak');
});
test('catatan perkiraan hanya untuk tanggal yang belum resmi', () => {
  const resmi = { ...P, mulaiPasti: true };
  assert.match(catatanTanggal(P, s('2027-01-01', '09:00')), /1 Ramadan masih perkiraan/); assert.equal(catatanTanggal(resmi, s('2027-01-01', '09:00')), '');
  assert.equal(catatanTanggal(resmi, s('2027-02-20', '09:00')), ''); assert.match(catatanTanggal(resmi, s('2027-03-08', '09:00')), /Lebaran masih perkiraan/);
  assert.equal(catatanTanggal(acuan.muhammadiyah, s('2027-03-08', '09:00')), '');
});
test('sebelum isbat, awal puasa tidak dipastikan', () => {
  assert.equal(s('2027-02-07', '19:00').judul, 'Besok diperkirakan puasa pertama');
  const m = s('2027-02-06', '19:00'); assert.equal(m.judul, 'Pantau hasil sidang isbat'); assert.match(m.kalimat, /bisa mulai besok atau lusa/); assert.equal(m.angka, '2 hari');
  assert.equal(s('2027-02-06', '19:00', { ...P, mulaiPasti: true }).judul, 'Ramadan sebentar lagi');
});
test('doa di beranda mengikuti waktu', () => {
  const d = (t, j, a = P) => doaSekarang(s(t, j, a));
  assert.deepEqual([d('2027-02-10', '03:30'), d('2027-02-10', '10:00'), d('2027-02-10', '17:00'), d('2027-02-10', '20:00')], ['niat-puasa', null, 'berbuka', 'witir']);
  assert.equal(d('2027-02-27', '20:00'), 'lailatulqadar'); assert.equal(d('2027-02-26', '20:00'), 'witir'); assert.equal(d('2027-02-28', '17:00'), 'berbuka');
  assert.equal(d('2027-01-10', '20:00'), null); assert.equal(d('2027-02-07', '20:00', { ...P, mulaiPasti: true }), 'niat-puasa'); assert.equal(d('2027-03-09', '20:00', { ...P, lebaranPasti: true }), 'niat-zakat');
});
