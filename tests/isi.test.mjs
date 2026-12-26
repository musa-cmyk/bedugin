import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import doa from '../data/doa.json' with { type: 'json' };
import tontonan from '../data/tontonan.json' with { type: 'json' };
import { bacaAcara, mendatang } from '../src/lib/acara.mjs';
import { bacaKuis, periksaSoal } from '../src/lib/kuis.mjs';
const USIA = ['anak', 'semua', 'remaja', 'dewasa'];

test('soal kuis lengkap, seimbang, dan tidak kembar', () => {
  const tema = bacaKuis(readFileSync('data/kuis.txt', 'utf8')); assert.equal(tema.length, 5);
  const semua = tema.flatMap((t) => t.soal); assert.equal(new Set(semua.map((s) => s.tanya)).size, semua.length); assert.equal(new Set(semua.map((s) => s.id)).size, semua.length);
  for (const t of tema) for (const k of 'MSL') assert.ok(t.soal.filter((s) => s.tingkat === k).length >= 5, `${t.id} ${k}`);
  for (const t of tema) for (const s of t.soal) assert.equal(periksaSoal(s, t.agama), '', s.tanya);
  for (const t of tema.filter((x) => x.agama)) for (const s of t.soal) assert.ok(s.sumber, `Tanpa sumber: ${s.tanya}`);
});
test('tema agama tersembunyi sampai ditandai sudah', () => {
  const isi = '== a | A | belum\nM|x?|1|2|3|4|QS 1\n== b | B | sudah\nM|y?|1|2|3|4|QS 1\n== c | C | umum\nM|z?|1|2|3|4';
  assert.deepEqual(bacaKuis(isi).map((t) => t.tayang), [false, true, true]);
  assert.throws(() => bacaKuis('== a | A | umum\nM|kurang|1|2'), /baris 2/);
});
test('tontonan memakai link https dan label usia', () => { for (const t of tontonan) { assert.match(t.url, /^https:\/\//); assert.ok(USIA.includes(t.usia), t.judul); assert.ok(['anak', 'film', 'tv'].includes(t.jenis)); assert.ok(t.biaya && t.tempat && t.ket); } });
test('doa lengkap dengan sumber', () => { assert.equal(new Set(doa.map((d) => d.id)).size, doa.length); for (const d of doa) { assert.match(d.arab, /[\u0600-\u06FF]/); assert.ok(d.latin && d.arti && d.sumber && d.kapan, d.id); } });
test('data/acara.txt sah', () => bacaAcara(readFileSync('data/acara.txt', 'utf8')));
test('jadwal acara: zona, urutan, dan yang sudah lewat', () => {
  const a = bacaAcara('# catatan\n2027-02-08 | 18:00 | WITA | B | TV | semua | https://a.id\n2027-02-08 | 03:00 | WIB | A | TV | anak | https://b.id');
  assert.deepEqual(a.map((x) => x.judul), ['A', 'B']); assert.equal(a[1].mulai, Date.parse('2027-02-08T10:00:00Z'));
  assert.deepEqual(mendatang(a, Date.parse('2027-02-08T05:00:00Z')).map((x) => x.judul), ['B']);
  for (const salah of ['2027-02-31 | 18:00 | WIB | B | TV | semua | https://a.id', '2027-02-08 | 25:00 | WIB | B | TV | semua | https://a.id', '2027-02-08 | 18:00 | WIB | B | TV | bocah | https://a.id', '2027-02-08 | 18:00 | WIB | B | TV | semua | javascript:1']) assert.throws(() => bacaAcara(salah), /baris 1/);
});
