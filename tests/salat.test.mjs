import assert from 'node:assert/strict';
import { test } from 'node:test';
import kota from '../data/kota.json' with { type: 'json' };
import { berikutnya, jam, lama, waktuSalat } from '../src/lib/salat.mjs';
import { saatDi } from '../src/lib/tanggal.mjs';
const K = (id) => kota.find((k) => k.id === id);
const menit = (t) => { const [j, m] = t.split('.').map(Number); return j * 60 + m; };

test('selisih dengan jadwal Kemenag 2026 paling besar 1 menit', () => {
  for (const [id, tanggal, subuh, magrib, isya] of [
    ['jakarta', '2026-02-19', '04.41', '18.18', '19.28'],
    ['semarang', '2026-02-19', '04.26', '18.04', '19.14'],
    ['surakarta', '2026-03-03', '04.26', '17.59', '19.08'],
    ['surakarta', '2026-02-25', '04.25', '18.01', '19.11'],
    ['denpasar', '2026-02-26', '05.07', '18.44', '19.54'],
  ]) {
    const w = waktuSalat(K(id), tanggal), beda = (n, r) => Math.abs(menit(jam(w[n], K(id).zona)) - menit(r));
    for (const [n, r] of [['subuh', subuh], ['magrib', magrib], ['isya', isya]]) assert.ok(beda(n, r) <= 1, `${id} ${tanggal} ${n}: ${jam(w[n], K(id).zona)} / ${r}`);
    assert.equal(w.subuh - w.imsak, 600000);
  }
});
test('hitung mundur berpindah dengan benar', () => {
  const b = K('boyolali'), di = (t, j) => berikutnya(b, saatDi(b.zona, t, j));
  const w8 = waktuSalat(b, '2027-02-08'), w9 = waktuSalat(b, '2027-02-09');
  assert.deepEqual([di('2027-02-08', '03:00').nama, di('2027-02-08', '12:00').nama], ['imsak', 'buka']);
  assert.equal(berikutnya(b, new Date(+w8.imsak + 60000)).nama, 'subuh');
  assert.equal(+di('2027-02-08', '20:00').waktu, +w9.imsak);
  assert.equal(+di('2027-02-09', '00:30').waktu, +w9.imsak);
  assert.equal(berikutnya(b, w8.magrib).nama, 'imsak');
  for (let m = 0; m < 1440; m += 7) assert.ok(berikutnya(b, new Date(+saatDi(b.zona, '2027-02-08', '00:00') + m * 60000)).menit >= 0);
});
test('lama waktu dalam kata', () => assert.deepEqual([0, 38, 60, 134].map(lama), ['kurang dari 1 menit', '38 menit', '1 jam', '2 jam 14 menit']));
test('data kota sah', () => {
  assert.ok(kota.length >= 80); assert.equal(new Set(kota.map((k) => k.id)).size, kota.length); assert.equal(new Set(kota.map((k) => k.provinsi)).size, 38);
  for (const k of kota) { assert.ok(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'].includes(k.zona)); assert.ok(k.lintang >= -11 && k.lintang <= 6 && k.bujur >= 95 && k.bujur <= 141, k.id); }
});
