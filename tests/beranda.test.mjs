import assert from 'node:assert/strict';
import { test } from 'node:test';
import acuan from '../data/tanggal.json' with { type: 'json' };
import kota from '../data/kota.json' with { type: 'json' };
import { sorotan, susunan, waktuHari } from '../src/lib/beranda.mjs';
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
  assert.match(s('2027-02-07', '19:00').kalimat, /Tarawih malam ke-1/); assert.equal(s('2027-02-07', '19:00').label, 'Menuju imsak');
  const l = s('2027-03-09', '19:00'); assert.equal(l.label, 'Malam takbiran'); assert.doesNotMatch(l.kalimat, /Tarawih/);
  assert.equal(s('2027-03-10', '09:00').judul, 'Selamat Idulfitri'); assert.equal(s('2027-04-10', '09:00').label, 'Ramadan 1448 H');
});
