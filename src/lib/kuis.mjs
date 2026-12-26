export const TINGKAT = { M: 'Mudah', S: 'Sedang', L: 'Sulit' };
/** Membaca data/kuis.txt. Tema bertanda "belum" tidak ditayangkan sampai diperiksa guru diniyah. */
export function bacaKuis(isi) {
  const tema = [];
  isi.split(/\r?\n/).forEach((baris, i) => {
    if (!baris.trim() || baris.startsWith('#')) return;
    const salah = (apa) => { throw new Error(`data/kuis.txt baris ${i + 1}: ${apa}`); };
    if (baris.startsWith('==')) {
      const [id, nama, status] = baris.slice(2).split('|').map((x) => x.trim());
      if (!['umum', 'belum', 'sudah'].includes(status)) salah('status tema harus umum, belum, atau sudah.');
      tema.push({ id, nama, agama: status !== 'umum', tayang: status !== 'belum', soal: [] });
      return;
    }
    const [tingkat, tanya, ...sisa] = baris.split('|').map((x) => x.trim());
    if (!tema.length || !TINGKAT[tingkat] || !tanya || sisa.length < 4 || sisa.slice(0, 4).some((x) => !x)) salah('isian belum lengkap.');
    tema.at(-1).soal.push({ tingkat, tanya, pilihan: sisa.slice(0, 4), ...(sisa[4] && { sumber: sisa[4] }) });
  });
  return tema;
}
export function kocok(daftar, acak = Math.random) {
  const h = [...daftar];
  for (let i = h.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [h[i], h[j]] = [h[j], h[i]]; }
  return h;
}
/** Soal bergiliran. Setiap pemain mendapat tingkatnya sendiri dan jumlah soal yang sama, tanpa ada soal berulang. */
export function susunRonde({ tema, pemain, jumlah, acak = Math.random }) {
  const tumpukan = Object.fromEntries(Object.keys(TINGKAT).map((t) => [t, kocok(tema.flatMap((x) => x.soal.filter((s) => s.tingkat === t)), acak)]));
  const cukup = Math.min(jumlah, ...Object.keys(TINGKAT).map((t) => { const n = pemain.filter((p) => p.tingkat === t).length; return n ? Math.floor(tumpukan[t].length / n) : jumlah; }));
  return Array.from({ length: cukup * pemain.length }, (_, i) => {
    const giliran = i % pemain.length, s = tumpukan[pemain[giliran].tingkat].pop(), pilihan = kocok(s.pilihan, acak);
    return { ...s, pemain: giliran, pilihan, benar: pilihan.indexOf(s.pilihan[0]) };
  });
}
export const peringkat = (pemain) => pemain.map((p) => ({ ...p, tempat: 1 + pemain.filter((q) => q.skor > p.skor).length })).sort((a, b) => a.tempat - b.tempat);
