import assert from 'node:assert/strict';
import { test } from 'node:test';
import acuan from './acuan.mjs';
import { bacaan, catatHalaman, jarakCatat, pindahKhatam, tambahHalaman } from '../src/lib/khatam.mjs';
import { dariCadangan, keCadangan, plannerBaru } from '../src/lib/planner.mjs';
const P = acuan.pemerintah, b = (p, t) => bacaan(p, 'p1', P, t), H = '2027-02-10';

test('halaman tercatat otomatis hanya bila sesuai urutan', () => {
  let p = plannerBaru(); assert.equal(b(p, H).berikut, 1);
  p = catatHalaman(p, 'p1', P, H, 1); p = catatHalaman(p, 'p1', P, H, 1); assert.equal(b(p, H).total, 1); assert.equal(b(p, H).berikut, 2);
  p = catatHalaman(p, 'p1', P, H, 293); assert.equal(b(p, H).total, 1);
  p = catatHalaman(p, 'p1', P, '2027-02-11', 2); assert.deepEqual([b(p, '2027-02-11').total, b(p, '2027-02-11').hariIni], [2, 1]);
});
test('bacaan sebelum Ramadan tidak ikut dihitung saat Ramadan', () => {
  const p = tambahHalaman(plannerBaru(), 'p1', '2026-12-26', 12);
  assert.deepEqual([b(p, '2026-12-27').total, b(p, '2026-12-27').berikut, b(p, H).total, b(p, H).berikut], [12, 13, 0, 1]);
});
test('setelah halaman 604 kembali ke halaman 1', () => { let p = tambahHalaman(plannerBaru(), 'p1', H, 603); assert.equal(b(p, H).berikut, 604); p = catatHalaman(p, 'p1', P, '2027-02-11', 604); assert.equal(b(p, H).berikut, 1); assert.equal(b(p, H).total, 604); });
test('mencatat beberapa halaman sekaligus dibatasi 20', () => { const x = { berikut: 21 }; assert.deepEqual([21, 23, 40, 41, 20, 5].map((h) => jarakCatat(x, h)), [1, 3, 20, 0, 0, 0]); assert.equal(jarakCatat({ berikut: 603 }, 2), 4); });
test('urutan khatam bisa dipindah tanpa mengubah jumlah, dan ikut cadangan', () => {
  let p = tambahHalaman(plannerBaru(), 'p1', H, 30); p = pindahKhatam(p, 'p1', P, H, 10); assert.deepEqual([b(p, H).berikut, b(p, H).total], [10, 30]);
  p = catatHalaman(p, 'p1', P, H, 10); assert.equal(b(p, H).berikut, 11); assert.deepEqual(dariCadangan(keCadangan(p)).planner, p);
  p = pindahKhatam(p, 'p1', P, H, 604); assert.equal(b(p, H).berikut, 604);
});
