import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acakPuzzle, geser, kartuPasangan, selesai } from '../src/lib/main.mjs';
test('puzzle teracak selalu bisa diselesaikan', () => {
  for (const n of [3, 4]) for (let i = 0; i < 20; i++) {
    const p = acakPuzzle(n), kosong = p.indexOf(0); assert.equal(selesai(p), false); assert.deepEqual([...p].sort((a, b) => a - b), Array.from({ length: n * n }, (_, k) => k));
    let balik = 0; const u = p.filter(Boolean); for (let a = 0; a < u.length; a++) for (let b = a + 1; b < u.length; b++) if (u[a] > u[b]) balik++;
    const barisDariBawah = n - Math.floor(kosong / n); assert.equal(n % 2 ? balik % 2 : (balik + barisDariBawah) % 2, n % 2 ? 0 : 1);
  }
});
test('hanya kotak di sebelah yang kosong yang bisa digeser', () => {
  const p = [1, 2, 3, 4, 5, 6, 7, 0, 8]; assert.deepEqual(geser(p, 8, 3), [1, 2, 3, 4, 5, 6, 7, 8, 0]); assert.equal(selesai(geser(p, 8, 3)), true); assert.equal(geser(p, 0, 3), p); assert.equal(geser([1, 2, 0, 3, 4, 5, 6, 7, 8], 3, 3)[2], 0);
});
test('kartu selalu berpasangan', () => { const k = kartuPasangan(['a', 'b', 'c', 'd'], 3); assert.equal(k.length, 6); for (const x of new Set(k)) assert.equal(k.filter((y) => y === x).length, 2); });
