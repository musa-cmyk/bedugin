import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { quran } from 'quran-meta/hafs';
import mushaf from '../scripts/mushaf.mjs';
import { angkaArab, juzDi, SURAH } from '../src/lib/quran.mjs';
const xml = readFileSync('data/quran/quran-uthmani.xml', 'utf8');

test('teks Tanzil tidak berubah satu huruf pun', () => {
  assert.equal(createHash('sha256').update(xml).digest('hex'), 'af9311c521b5dadab01ea1ef259c281ffa83cf224bad24ee89469ce1c3c72916');
  const asli = [...xml.matchAll(/<aya [^>]*? text="([^"]*)"/g)].map((x) => x[1]); assert.equal(asli.length, 6236);
  assert.deepEqual(mushaf.halaman.flat().map((a) => a[2]), asli);
});
test('604 halaman, 30 juz, 114 surah', () => {
  assert.equal(mushaf.halaman.length, 604); assert.equal(mushaf.juz.length, 30); assert.equal(mushaf.surah.length, 114); assert.equal(new Set(SURAH).size, 114);
  mushaf.halaman.forEach((h, i) => { assert.ok(h.length, `halaman ${i + 1} kosong`); assert.equal(quran.findPage(h[0][0], h[0][1]), i + 1); });
  mushaf.surah.forEach((s, i) => assert.equal(s[2], quran.getAyahCountInSurah(i + 1), s[0]));
});
test('halaman surah yang dikenal pada mushaf Madinah', () => {
  const h = (n) => mushaf.surah[n - 1][3];
  assert.deepEqual([1, 2, 18, 36, 55, 56, 67, 78, 114].map(h), [1, 2, 293, 440, 531, 534, 562, 582, 604]);
  assert.deepEqual([1, 2, 3, 30].map((j) => mushaf.juz[j - 1]), [1, 22, 42, 582]); assert.deepEqual([1, 21, 22, 604].map((x) => juzDi(mushaf.juz, x)), [1, 1, 2, 30]);
  assert.ok(mushaf.halaman[41].some((a) => a[0] === 2 && a[1] === 255));
});
test('basmalah ada di semua surah kecuali Al-Fatihah (ayat 1) dan At-Taubah', () => assert.deepEqual(mushaf.surah.flatMap((s, i) => (s[4] ? [] : [i + 1])), [1, 9]));
test('angka Arab', () => assert.equal(angkaArab(286), '٢٨٦'));
