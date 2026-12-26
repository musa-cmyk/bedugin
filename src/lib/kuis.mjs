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
    tema.at(-1).soal.push({ id: `${tema.at(-1).id}-${tema.at(-1).soal.length + 1}`, baris, tingkat, tanya, pilihan: sisa.slice(0, 4), ...(sisa[4] && { sumber: sisa[4] }) });
  });
  return tema;
}
const isian = (s) => [s.tanya, ...(Array.isArray(s.pilihan) ? s.pilihan : []), s.sumber ?? ''];
/** Alasan soal belum bisa dipakai, atau teks kosong bila sudah benar. */
export function periksaSoal(s, agama) {
  if (!Object.hasOwn(TINGKAT, s.tingkat)) return 'Pilih tingkat soalnya.';
  if (!Array.isArray(s.pilihan) || s.pilihan.length !== 4 || isian(s).some((x) => typeof x !== 'string')) return 'Soal perlu empat pilihan jawaban.';
  if (!s.tanya.trim() || s.pilihan.some((x) => !x.trim())) return 'Isi soal dan keempat jawabannya.';
  if (isian(s).some((x) => /[\r\n]/.test(x))) return 'Setiap isian harus satu baris.';
  if (isian(s).some((x) => x.includes('|'))) return 'Jangan memakai garis tegak ( | ).';
  if (s.tanya.length > 300 || isian(s).slice(1).some((x) => x.length > 120)) return 'Tulisannya terlalu panjang.';
  if (new Set(s.pilihan.map((x) => x.trim().toLowerCase())).size < 4) return 'Ada pilihan jawaban yang sama.';
  return agama && !(s.sumber ?? '').trim() ? 'Sumber wajib diisi untuk soal agama.' : '';
}
/** Mengganti satu baris soal. kiriman.lama harus sama persis dengan baris yang ada, supaya perbaikan basi tidak menimpa yang baru. */
export function ubahSoal(isi, kiriman) {
  const baris = isi.split('\n'), semua = bacaKuis(isi), asal = semua.flatMap((t) => t.soal.map((s) => ({ ...s, agama: t.agama }))).find((s) => s.baris === kiriman.lama);
  if (!asal) throw new Error('Soal ini sudah berubah atau tidak ditemukan. Muat ulang halaman soal, lalu perbaiki lagi.');
  const salah = periksaSoal(kiriman, asal.agama);
  if (salah) throw new Error(salah);
  const baru = [kiriman.tingkat, ...isian(kiriman)].map((x) => x.trim()).join('|').replace(/\|$/, ''), tanya = kiriman.tanya.trim();
  if (baru === asal.baris) throw new Error('Tidak ada yang berubah.');
  if (semua.some((t) => t.soal.some((s) => s.id !== asal.id && s.tanya === tanya))) throw new Error('Soal yang sama sudah ada.');
  return baris.map((b) => (b === asal.baris ? baru : b)).join('\n');
}
export const teksPerbaikan = (k, tema) => `Tema: ${tema}\nSebelum: ${k.lama}\nSesudah: ${[k.tingkat, ...isian(k)].join('|')}`;
/** Halaman GitHub dengan isi yang sudah terisi. Pengirim tinggal menekan tombol kirim. */
export function tautanPerbaikan(repo, k, tema) {
  const u = new URL(`https://github.com/${repo}/issues/new`);
  u.searchParams.set('title', `Perbaikan soal: ${k.tanya.slice(0, 80)}`);
  u.searchParams.set('body', `${teksPerbaikan(k, tema).replace(/^/gm, '    ')}\n\nBagian di bawah dibaca otomatis. Jangan diubah.\n\n\`\`\`json\n${JSON.stringify(k)}\n\`\`\`\n`);
  return u.href;
}
export function bacaKiriman(teks) {
  try { const k = JSON.parse(teks.match(/^```json\r?\n(.+?)\r?\n```\s*$/m)[1]); if (k && typeof k === 'object') return k; } catch { /* pesan di bawah */ }
  throw new Error('Isi perbaikan tidak terbaca. Kirim ulang lewat tombol Perbaiki di halaman soal.');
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
