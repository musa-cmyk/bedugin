/** Mushaf 604 halaman, disusun saat build dari data/quran/quran-uthmani.xml dan pembagian halaman quran-meta. */
import { readFileSync } from 'node:fs';
import { quran } from 'quran-meta/hafs';
import { susunMushaf } from '../src/lib/quran.mjs';
const awal = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1).first);
export default susunMushaf(readFileSync('data/quran/quran-uthmani.xml', 'utf8'), awal(604, (h) => quran.getPageMeta(h)), awal(30, (j) => quran.getJuzMeta(j)));
