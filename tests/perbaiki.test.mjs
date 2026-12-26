import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bacaKiriman, bacaKuis, tautanPerbaikan, ubahSoal } from '../src/lib/kuis.mjs';
const isi = '# catatan\n== n | Nabi | sudah\nM|Siapa?|Nuh|Musa|Isa|Hud|QS Hud: 37\nS|Kitab?|Zabur|Injil|Taurat|Suhuf|QS An-Nisa: 163\n== u | Umum | umum\nM|Buah?|Kurma|Apel|Jeruk|Pir\n';
const s = bacaKuis(isi)[0].soal[0], baru = { lama: s.baris, tingkat: 'S', tanya: 'Nabi pembuat kapal?', pilihan: ['Nuh', 'Musa', 'Isa', 'Hud'], sumber: 'QS Hud: 37' };

test('hanya baris soal itu yang berubah', () => assert.equal(ubahSoal(isi, baru), isi.replace(s.baris, 'S|Nabi pembuat kapal?|Nuh|Musa|Isa|Hud|QS Hud: 37')));
test('kiriman bolak-balik lewat link GitHub, termasuk tanda khusus', () => {
  const b = { ...baru, tanya: 'Apa "ini" & itu? ```json $& <b> 100%' }, u = new URL(tautanPerbaikan('a/b', b, 'Nabi'));
  assert.equal(u.origin + u.pathname, 'https://github.com/a/b/issues/new'); assert.match(u.searchParams.get('title'), /^Perbaikan soal: /);
  const k = bacaKiriman(u.searchParams.get('body').replace(/\n/g, '\r\n')); assert.deepEqual(k, b); assert.ok(ubahSoal(isi, k).includes('S|Apa "ini" & itu? ```json $& <b> 100%|Nuh'));
});
test('perbaikan yang keliru ditolak dan tidak mengubah apa pun', () => {
  const tolak = (ubahan, pesan) => assert.throws(() => ubahSoal(isi, { ...baru, ...ubahan }), pesan);
  tolak({ lama: 'M|tidak ada' }, /sudah berubah/); tolak({ lama: '== n | Nabi | sudah' }, /sudah berubah/); tolak({ lama: '' }, /sudah berubah/);
  tolak({ tanya: 'a|b' }, /garis tegak/); tolak({ tanya: 'a\n== x | X | umum' }, /satu baris/); tolak({ pilihan: ['Nuh', 'nuh', 'Isa', 'Hud'] }, /sama/); tolak({ pilihan: ['Nuh', 'Musa', 'Isa'] }, /empat/);
  tolak({ sumber: '' }, /sumber/i); tolak({ tingkat: 'X' }, /tingkat/i); tolak({ tanya: '' }, /soal/i); tolak({ tanya: 'x'.repeat(301) }, /panjang/); tolak({ tanya: 'Kitab?' }, /sudah ada/);
  tolak({ tingkat: 'M', tanya: 'Siapa?' }, /Tidak ada yang berubah/); tolak({ pilihan: ['Nuh', 5, 'Isa', 'Hud'] }, /./);
  for (const k of ['', 'halo', '```json\n{rusak\n```', '```json\nnull\n```']) assert.throws(() => bacaKiriman(k), /tidak terbaca/);
});
test('soal umum boleh tanpa sumber', () => { const u = bacaKuis(isi)[1].soal[0]; assert.ok(ubahSoal(isi, { lama: u.baris, tingkat: 'M', tanya: 'Buah apa?', pilihan: u.pilihan, sumber: '' }).includes('M|Buah apa?|Kurma|Apel|Jeruk|Pir\n')); });
