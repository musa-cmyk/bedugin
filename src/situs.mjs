/** Satu-satunya tempat identitas situs. Ubah di sini saja. */
const situs = {
  nama: 'Bedugin',
  slogan: 'Teman ibadah dan hiburan Ramadan untuk semua umur.',
  repo: 'musa-cmyk/bedugin',
  asal: 'https://musa-cmyk.github.io',
  dasar: '/bedugin/',
  pembuat: 'musa-cmyk',
  brand: 'Ruang Digital',
  web: 'https://ruangdigital-id.vercel.app/',
  saweria: 'https://saweria.co/pixeldev',
  menu: [{ id: '', nama: 'Beranda', ikon: 'house' }, { id: 'ibadah', nama: 'Ibadah', ikon: 'moon-star' }, { id: 'quran', nama: 'Qur\'an', ikon: 'book-open' }, { id: 'planner', nama: 'Planner', ikon: 'calendar-check' }, { id: 'hiburan', nama: 'Hiburan', ikon: 'gamepad-2' }],
};
situs.alamat = situs.asal + situs.dasar;
situs.github = `https://github.com/${situs.repo}`;
situs.atribusi = `Dibuat oleh ${situs.pembuat} · ${situs.brand}`;
export default situs;
