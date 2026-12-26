import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import bingo from '../data/bingo.json' with { type: 'json' };
import kata from '../data/kata.json' with { type: 'json' };
import { bingoBaru, cermatBaru, garisBingo, jawab, menyerah, sahkanBingo, soalBerikut, tandaiBingo, tekan, tumpukanKata } from '../src/lib/ramai.mjs';

test('kata: tidak kembar, dan yang sudah muncul keluar belakangan', () => {
  for (const k of kata) { assert.ok(k.kata.length >= 25, k.id); assert.equal(new Set(k.kata).size, k.kata.length, k.id); for (const w of k.kata) assert.ok(w.length <= 18, w); }
  const sudah = kata[0].kata.slice(0, 10), t = tumpukanKata(kata, ['makanan'], sudah); assert.equal(t.length, kata[0].kata.length); assert.deepEqual(new Set(t.slice(-10)), new Set(sudah)); assert.deepEqual(tumpukanKata(kata, []), []);
});
test('cerdas cermat: rebut 10, lempar 5, dua kali salah tidak ada poin', () => {
  let s = tekan(cermatBaru(), 1); assert.equal(tekan(s, 0), s); assert.deepEqual(jawab(s, 2, 2).skor, [0, 10]);
  s = jawab(s, 0, 2); assert.deepEqual([s.tahap, s.tim, s.lempar, s.salah], ['jawab', 0, true, [0]]); assert.equal(jawab(s, 0, 2), s);
  const b = jawab(s, 2, 2); assert.deepEqual([b.skor, b.benar, b.tahap], [[5, 0], 0, 'selesai']); assert.deepEqual([jawab(s, 1, 2).skor, jawab(s, 1, 2).tahap], [[0, 0], 'selesai']);
  assert.equal(jawab(b, 2, 2), b); assert.deepEqual(soalBerikut(b), { ...cermatBaru(), skor: [5, 0] });
});
test('cerdas cermat: waktu habis dilempar, tidak ada yang tahu boleh dilewati', () => { const s = jawab(tekan(cermatBaru(), 0), null, 1); assert.deepEqual([s.tim, s.salah, s.lempar], [1, [], true]); assert.equal(jawab(s, null, 1).tahap, 'selesai'); assert.equal(menyerah(cermatBaru()).tahap, 'selesai'); assert.equal(menyerah(s), s); });
test('bingo: 16 tantangan berbeda, garis datar, tegak, dan miring', () => {
  assert.equal(new Set(bingo.map((b) => b.id)).size, bingo.length); for (const b of bingo) { assert.ok(b.label.length <= 16 && b.ket, b.id); assert.ok(existsSync(`node_modules/lucide-static/icons/${b.ikon}.svg`), b.ikon); }
  let b = bingoBaru(bingo); assert.equal(new Set(b.kartu).size, 16); const isi = (...n) => n.reduce((x, i) => tandaiBingo(x, b.kartu[i]), b);
  assert.deepEqual([garisBingo(b).jumlah, garisBingo(isi(0, 1, 2)).jumlah, garisBingo(isi(0, 1, 2, 3)).jumlah, garisBingo(isi(1, 5, 9, 13)).jumlah, garisBingo(isi(0, 5, 10, 15)).jumlah, garisBingo(isi(3, 6, 9, 12)).jumlah, garisBingo(isi(...Array(16).keys())).jumlah], [0, 0, 1, 1, 1, 1, 10]);
  assert.deepEqual(tandaiBingo(tandaiBingo(b, b.kartu[0]), b.kartu[0]).sudah, []); assert.equal(tandaiBingo(b, 'asing'), b);
  assert.deepEqual(sahkanBingo(isi(0), bingo), isi(0)); for (const r of [null, {}, { kartu: ['x'] }, { kartu: Array(16).fill('takjil') }]) assert.equal(sahkanBingo(r, bingo), null);
});
