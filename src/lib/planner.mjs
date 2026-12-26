import { saatDi, tambahHari, tanggalRamadan, tanggalSah, zonaSah } from './tanggal.mjs';

/** Data planner. Semua fungsi mengembalikan objek baru dan tidak mengubah masukannya. */
export const SALAT = ['subuh', 'zuhur', 'asar', 'magrib', 'isya'];
/** Amalan sepuluh malam terakhir, dicatat pada tanggal puasa sesudah malam itu. */
export const AMALAN_MALAM = ['malam', 'tilawah', 'doa', 'istigfar', 'sedekah', 'keluarga', 'bangun'];
export const INGAT = [5, 15, 30, 60];
const PUASA = { anak: ['penuh', 'setengah', 'tidak', 'haid'], dewasa: ['penuh', 'tidak', 'haid'] };
const DITOLAK = { ok: false, pesan: 'Berkas ini bukan cadangan Bedugin atau sudah rusak. Datamu tidak diubah.' };
const teks = (t, batas) => (typeof t === 'string' ? t.trim().slice(0, batas) : '');
const nomor = (daftar, awalan) => `${awalan}${Math.max(0, ...daftar.map((x) => Number(x.id.slice(1)))) + 1}`;
const orangKe = (p, id) => p.orang.find((o) => o.id === id);

export const plannerBaru = () => ({ versi: 1, aktif: 'p1', urut: 1, orang: [{ id: 'p1', nama: 'Aku', jenis: 'dewasa', target: [] }], catatan: {}, agenda: [] });
export function tambahOrang(p, nama, jenis, perempuan = false) {
  const bersih = teks(nama, 30);
  if (!bersih || !PUASA[jenis] || p.orang.length >= 12) return p;
  const urut = p.urut + 1, id = `p${urut}`;
  return { ...p, urut, aktif: id, orang: [...p.orang, { id, nama: bersih, jenis, target: [], ...(perempuan && { perempuan: true }) }] };
}
export function hapusOrang(p, id) {
  if (p.orang.length < 2 || !orangKe(p, id)) return p;
  const orang = p.orang.filter((o) => o.id !== id), { [id]: _, ...catatan } = p.catatan;
  return { ...p, orang, catatan, aktif: p.aktif === id ? orang[0].id : p.aktif };
}
const rapikanTarget = (t) => (Array.isArray(t) ? t : []).filter((x) => /^t\d{1,6}$/.test(x?.id) && teks(x.teks, 60)).slice(0, 10).map((x) => ({ id: x.id, teks: teks(x.teks, 60) }));
export const ubahOrang = (p, id, { nama, target, perempuan }) => ({ ...p, orang: p.orang.map((o) => {
  if (o.id !== id) return o;
  const { perempuan: lama, ...inti } = o;
  return { ...inti, nama: teks(nama, 30) || o.nama, target: target ? rapikanTarget(target) : o.target, ...((perempuan ?? lama) && { perempuan: true }) };
}) });
const bulat = (n, batas) => (Number.isInteger(n) && n > 0 && n <= batas ? n : undefined);
const tambahan = ({ khatam, diganti, mulai }) => ({ ...(bulat(khatam, 10) && { khatam }), ...(bulat(diganti, 30) && { diganti }), ...(['sebelum', 'ramadan', 'sesudah'].includes(mulai?.masa) && bulat(mulai.hal, 604) && { mulai: { masa: mulai.masa, hal: mulai.hal } }) });
/** khatam = target khatam Ramadan ini; diganti = puasa pengganti yang sudah dikerjakan; mulai = halaman awal khatam pada masa itu. */
export const aturOrang = (p, id, ubahan) => ({ ...p, orang: p.orang.map((o) => { if (o.id !== id) return o; const { khatam, diganti, mulai, ...inti } = o; return { ...inti, ...tambahan({ khatam, diganti, mulai, ...ubahan }) }; }) });
/** Tidak memakai ulang id yang masih tercatat pada hari lain, supaya centang lama tidak pindah ke target baru. */
export function tambahTarget(p, id, isi) {
  const o = orangKe(p, id), lama = Object.values(p.catatan[id] ?? {}).flatMap((c) => c.target ?? []).map((t) => ({ id: t }));
  return ubahOrang(p, id, { target: [...o.target, { id: nomor([...o.target, ...lama], 't'), teks: isi }] });
}

function rapikanCatatan(c, jenis) {
  const h = {};
  if (PUASA[jenis].includes(c.puasa)) h.puasa = c.puasa;
  if (Array.isArray(c.salat)) { const s = SALAT.filter((x) => c.salat.includes(x)); if (s.length) h.salat = s; }
  for (const k of ['tarawih', 'sedekah']) if (c[k] === true) h[k] = true;
  if (Number.isInteger(c.tilawah) && c.tilawah > 0) h.tilawah = Math.min(c.tilawah, 604);
  if (Array.isArray(c.target)) { const t = c.target.filter((x) => /^t\d{1,6}$/.test(x)); if (t.length) h.target = t; }
  if (Array.isArray(c.malam)) { const m = AMALAN_MALAM.filter((x) => c.malam.includes(x)); if (m.length) h.malam = m; }
  if (teks(c.kebaikan, 140)) h.kebaikan = teks(c.kebaikan, 140);
  return h;
}
export function ubahCatatan(p, id, tanggal, perubahan) {
  const o = orangKe(p, id);
  if (!o || !tanggalSah(tanggal)) return p;
  return { ...p, catatan: { ...p.catatan, [id]: { ...p.catatan[id], [tanggal]: rapikanCatatan({ ...p.catatan[id]?.[tanggal], ...perubahan }, o.jenis) } } };
}
/** Menandai haid dari tanggal awal sampai akhir. Rentang yang terbalik atau lebih dari 60 hari diabaikan. */
export function tandaiHaid(p, id, dari, sampai) {
  if (!tanggalSah(dari) || !tanggalSah(sampai) || sampai < dari || tambahHari(dari, 60) <= sampai) return p;
  let h = p;
  for (let t = dari; t <= sampai; t = tambahHari(t, 1)) h = ubahCatatan(h, id, t, { puasa: 'haid' });
  return h;
}
export function ringkasan(p, id, acuan) {
  const isi = tanggalRamadan(acuan).map((t) => p.catatan[id]?.[t] ?? {}), hitung = (f) => isi.filter(f).length, haid = hitung((c) => c.puasa === 'haid');
  return { puasa: hitung((c) => c.puasa === 'penuh'), setengah: hitung((c) => c.puasa === 'setengah'), haid, perluDiganti: haid + (orangKe(p, id)?.jenis === 'dewasa' ? hitung((c) => c.puasa === 'tidak') : 0), tarawih: hitung((c) => c.tarawih), tilawah: isi.reduce((n, c) => n + (c.tilawah ?? 0), 0) };
}
export function teksRingkasan(p, id, acuan) {
  const hidup = tanggalRamadan(acuan).slice(20).map((t) => p.catatan[id]?.[t]).filter((c) => c?.tarawih || c?.malam?.length).length;
  const r = ringkasan(p, id, acuan), akhir = `${hidup ? ` · ${hidup} malam terakhir diisi ibadah` : ''}${r.haid ? ` · haid ${r.haid} hari` : ''}${r.perluDiganti ? ` · perlu diganti ${r.perluDiganti} hari` : ''}`;
  if (orangKe(p, id)?.jenis === 'anak') return `Puasa penuh ${r.puasa} hari · setengah hari ${r.setengah} kali${r.tilawah ? ` · tilawah ${r.tilawah} halaman` : ''}${akhir}`;
  return `Puasa ${r.puasa} hari · tarawih ${r.tarawih} malam · tilawah ${r.tilawah} halaman${akhir}`;
}

export const mulaiAgenda = (a) => saatDi(a.zona, a.tanggal, a.jam);
function rapikanAgenda(a) {
  if (!teks(a?.judul, 80) || !tanggalSah(a.tanggal) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(a.jam) || !zonaSah(a.zona)) return null;
  return { id: a.id, judul: teks(a.judul, 80), tanggal: a.tanggal, jam: a.jam, zona: a.zona, tempat: teks(a.tempat, 80), ingat: INGAT.includes(a.ingat) ? a.ingat : 15 };
}
const urutkan = (agenda) => [...agenda].sort((a, b) => mulaiAgenda(a) - mulaiAgenda(b));
export function tambahAgenda(p, agenda) {
  const a = rapikanAgenda({ ...agenda, id: agenda.id ?? `a${crypto.randomUUID()}` });
  return a ? { ...p, agenda: urutkan([...p.agenda, a]) } : p;
}
export const hapusAgenda = (p, id) => ({ ...p, agenda: p.agenda.filter((a) => a.id !== id) });

/** Memeriksa data dari penyimpanan atau cadangan. Bagian kecil yang aneh dibuang; kerangka yang rusak menghasilkan null. */
export function sahkan(d) {
  if (d?.versi !== 1 || !Array.isArray(d.orang) || !d.orang.length || d.orang.length > 12) return null;
  if (d.orang.some((o) => !/^p\d{1,6}$/.test(o?.id) || !teks(o.nama, 30) || !Object.hasOwn(PUASA, o.jenis)) || new Set(d.orang.map((o) => o.id)).size !== d.orang.length) return null;
  const orang = d.orang.map((o) => ({ id: o.id, nama: teks(o.nama, 30), jenis: o.jenis, target: rapikanTarget(o.target), ...(o.perempuan === true && { perempuan: true }), ...tambahan(o) }));
  const catatan = {};
  for (const o of orang) {
    const milik = Object.entries(d.catatan?.[o.id] ?? {}).filter(([t, c]) => tanggalSah(t) && c && typeof c === 'object');
    if (milik.length) catatan[o.id] = Object.fromEntries(milik.map(([t, c]) => [t, rapikanCatatan(c, o.jenis)]));
  }
  const agenda = (Array.isArray(d.agenda) ? d.agenda : []).filter((a) => /^a[\w-]+$/.test(a?.id)).map(rapikanAgenda).filter(Boolean);
  return { versi: 1, aktif: orang.some((o) => o.id === d.aktif) ? d.aktif : orang[0].id, urut: Math.max(Number.isInteger(d.urut) && d.urut > 0 && d.urut < 1e6 ? d.urut : 0, ...orang.map((o) => Number(o.id.slice(1)))), orang, catatan, agenda: urutkan(agenda) };
}
export const keCadangan = (p) => JSON.stringify({ aplikasi: 'bedugin', ...p }, null, 1);
export function dariCadangan(isi) {
  try {
    const d = JSON.parse(isi), planner = d?.aplikasi === 'bedugin' ? sahkan(d) : null;
    return planner ? { ok: true, planner } : DITOLAK;
  } catch { return DITOLAK; }
}
