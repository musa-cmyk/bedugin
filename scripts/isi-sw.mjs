import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Integrasi Astro: menulis daftar berkas dan versi terbitan ke sw.js setelah build. */
export default () => ({ name: 'isi-sw', hooks: { 'astro:build:done': ({ dir }) => {
  const akar = fileURLToPath(dir), berkas = readdirSync(`${akar}_astro`).filter((b) => /\.(js|css)$|(jakarta-sans|grotesque)-latin-wght-|arabic-arabic-wght-|amiri-quran-arabic-/.test(b)).sort().map((b) => `_astro/${b}`);
  const sidik = createHash('sha256');
  for (const b of ['index.html', 'planner/index.html', 'quran/index.html', 'fikih/index.html', 'ibadah/index.html', 'hiburan/index.html', 'pengaturan/index.html', 'awal.js', 'sw.js', ...berkas]) sidik.update(readFileSync(akar + b));
  const isi = readFileSync(`${akar}sw.js`, 'utf8').replace('__VERSI__', sidik.digest('hex').slice(0, 12)).replace("['__BERKAS__']", JSON.stringify(berkas));
  if (/__VERSI__|__BERKAS__/.test(isi)) throw new Error('sw.js belum terisi');
  writeFileSync(`${akar}sw.js`, isi);
} } });
