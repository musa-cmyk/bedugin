/** Dijalankan GitHub Actions saat perbaikan soal diterima. Isi issue hanya dibaca sebagai data. */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { bacaKiriman, ubahSoal } from '../src/lib/kuis.mjs';
const BERKAS = 'data/kuis.txt', { issue } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
try { writeFileSync(BERKAS, ubahSoal(readFileSync(BERKAS, 'utf8'), bacaKiriman(issue.body ?? ''))); } catch (galat) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `alasan=${galat.message.split('\n')[0]}\n`);
  console.error(galat.message); process.exit(1);
}
