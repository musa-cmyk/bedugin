/** Satu-satunya tempat identitas situs. Ubah di sini saja. */
const situs = {
  nama: 'Bedugin',
  slogan: 'Planner, waktu buka, dan hiburan Ramadan untuk semua umur.',
  repo: 'musa-cmyk/bedugin',
  asal: 'https://musa-cmyk.github.io',
  dasar: '/bedugin/',
  pembuat: 'musa-cmyk',
  brand: 'Ruang Digital',
  saweria: 'https://saweria.co/pixeldev',
  menu: [{ id: '', nama: 'Beranda', ikon: 'house' }, { id: 'planner', nama: 'Planner', ikon: 'calendar-check' }, { id: 'pengaturan', nama: 'Pengaturan', ikon: 'settings' }],
};
situs.alamat = situs.asal + situs.dasar;
situs.github = `https://github.com/${situs.repo}`;
situs.atribusi = `Dibuat oleh ${situs.pembuat} · ${situs.brand}`;
export default situs;
