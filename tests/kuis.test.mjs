import assert from 'node:assert/strict';
import { test } from 'node:test';
import { peringkat, susunRonde } from '../src/lib/kuis.mjs';
const tema = ['a', 'b'].map((id) => ({ id, soal: 'MSL'.split('').flatMap((t) => Array.from({ length: 10 }, (_, i) => ({ tingkat: t, tanya: `${id}${t}${i}`, pilihan: ['benar', 'x', 'y', 'z'] }))) }));
let n = 1; const acak = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };

test('setiap pemain mendapat soal sesuai tingkatnya, bergiliran, tanpa ulang', () => {
  const pemain = [{ nama: 'Adik', tingkat: 'M' }, { nama: 'Kakak', tingkat: 'L' }], r = susunRonde({ tema, pemain, jumlah: 10, acak });
  assert.equal(r.length, 20); assert.deepEqual(r.slice(0, 4).map((s) => s.pemain), [0, 1, 0, 1]);
  assert.ok(r.every((s) => s.tingkat === pemain[s.pemain].tingkat)); assert.equal(new Set(r.map((s) => s.tanya)).size, 20);
  for (const s of r) { assert.equal(s.pilihan[s.benar], 'benar'); assert.equal(s.pilihan.length, 4); }
  assert.ok(new Set(r.map((s) => s.benar)).size > 1);
});
test('soal kurang: jumlah ronde sama untuk semua pemain', () => {
  const pemain = Array.from({ length: 6 }, (_, i) => ({ nama: String(i), tingkat: 'M' })), r = susunRonde({ tema: [tema[0]], pemain, jumlah: 5, acak });
  assert.equal(r.length, 6); assert.deepEqual(r.map((s) => s.pemain), [0, 1, 2, 3, 4, 5]);
});
test('peringkat dengan nilai seri', () => assert.deepEqual(peringkat([{ nama: 'A', skor: 2 }, { nama: 'B', skor: 5 }, { nama: 'C', skor: 5 }]).map((p) => [p.nama, p.tempat]), [['B', 1], ['C', 1], ['A', 3]]));
