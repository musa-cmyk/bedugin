import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
const baca = (f) => readFileSync(f, 'utf8');
const semua = (d) => readdirSync(d, { withFileTypes: true, recursive: true }).filter((f) => f.isFile() && /\.(astro|m?js|css|json|svg)$/.test(f.name)).map((f) => join(f.parentPath, f.name));

test('identitas Pustaka Guru tidak tertinggal', () => { for (const f of ['src', 'public', 'meta', 'scripts'].flatMap(semua)) assert.doesNotMatch(baca(f), /pustaka-guru|Pustaka Guru|guru-v/, f); });
test('info lonceng memuat Saweria dan tanggal yang sah', () => {
  const info = JSON.parse(baca('meta/info.json'));
  assert.equal(info.donation.saweria, 'https://saweria.co/pixeldev');
  for (const a of info.announcements) assert.match(a.date, /^\d{4}-\d\d-\d\d$/);
});
test('sw hanya menghapus cache milik Bedugin', () => { const sw = baca('public/sw.js'); assert.match(sw, /startsWith\('bedugin-'\)/); assert.match(sw, /const SIMPANAN = `bedugin-\$\{VERSI\}`/); });
test('kunci penyimpanan berawalan bedugin', () => { assert.match(baca('src/scripts/simpanan.js'), /`bedugin:\$\{kunci\}`/); assert.match(baca('public/awal.js'), /`bedugin:\$\{k\}`/); });
