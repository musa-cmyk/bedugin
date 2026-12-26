import situs from '../situs.mjs';

export const GET = () => new Response(JSON.stringify({
  id: situs.dasar, name: situs.nama, short_name: situs.nama, description: situs.slogan, lang: 'id',
  start_url: situs.dasar, scope: situs.dasar, display: 'standalone', background_color: '#1C2150', theme_color: '#1C2150',
  icons: [
    { src: `${situs.dasar}ikon/ikon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `${situs.dasar}ikon/ikon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: `${situs.dasar}ikon/ikon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [['Al-Qur\'an', 'quran/#lanjut'], ['Imsakiyah', 'ibadah/#jadwal'], ['Planner', 'planner/'], ['Kuis', 'hiburan/#kuis']].map(([name, url]) => ({ name, url: situs.dasar + url, icons: [{ src: `${situs.dasar}ikon/ikon-192.png`, sizes: '192x192' }] })),
}), { headers: { 'Content-Type': 'application/manifest+json' } });
