import { createHash } from 'node:crypto';
import mushaf from '../../../scripts/mushaf.mjs';
const isi = JSON.stringify(mushaf);
/** Nama berkas memuat sidik isinya, jadi salinan di HP hanya diunduh ulang kalau teksnya berganti. */
export const versi = createHash('sha256').update(isi).digest('hex').slice(0, 10);
export const getStaticPaths = () => [{ params: { versi } }];
export const GET = () => new Response(isi, { headers: { 'Content-Type': 'application/json' } });
