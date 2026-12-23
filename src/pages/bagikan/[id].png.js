import { gambarBagikan } from '../../lib/gambar.mjs';
import situs from '../../situs.mjs';

export const getStaticPaths = () => [{ params: { id: 'beranda' }, props: { judul: 'Teman Ramadan serumah.', deskripsi: situs.slogan, label: 'Untuk semua umur', namaIkon: 'moon-star' } }];
export const GET = async ({ props }) => new Response(await gambarBagikan(props), { headers: { 'Content-Type': 'image/png' } });
