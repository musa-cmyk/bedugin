import { HALAMAN } from './ibadah.mjs';
import { aturOrang, ubahCatatan } from './planner.mjs';
import { hariRamadan } from './tanggal.mjs';

/** Bacaan dihitung terpisah untuk masa sebelum, selama, dan sesudah Ramadan. */
export const masaBaca = (acuan, tanggal) => { const { fase } = hariRamadan(acuan, tanggal); return fase === 'sebelum' || fase === 'ramadan' ? fase : 'sesudah'; };
/** Posisi khatam seseorang. berikut = halaman yang akan dicatat berikutnya. */
export function bacaan(p, id, acuan, hari) {
  const masa = masaBaca(acuan, hari), milik = p.catatan[id] ?? {}, o = p.orang.find((x) => x.id === id);
  const total = Object.entries(milik).reduce((n, [t, c]) => n + (masaBaca(acuan, t) === masa ? c.tilawah ?? 0 : 0), 0), mulai = o?.mulai?.masa === masa ? o.mulai.hal : 1;
  return { masa, total, hariIni: milik[hari]?.tilawah ?? 0, mulai, berikut: ((mulai - 1 + total) % HALAMAN) + 1 };
}
export const tambahHalaman = (p, id, hari, n) => ubahCatatan(p, id, hari, { tilawah: Math.max(0, (p.catatan[id]?.[hari]?.tilawah ?? 0) + n) });
/** Jumlah halaman yang tercatat bila hal selesai dibaca. 0 bila di luar urutan atau melompat lebih dari 20 halaman. */
export const jarakCatat = (b, hal) => { const n = ((hal - b.berikut + HALAMAN) % HALAMAN) + 1; return n <= 20 ? n : 0; };
/** Hanya halaman yang tepat pada urutannya yang tercatat otomatis, jadi halaman yang sama tidak dihitung dua kali. */
export const catatHalaman = (p, id, acuan, hari, hal) => (bacaan(p, id, acuan, hari).berikut === hal ? tambahHalaman(p, id, hari, 1) : p);
/** Memindahkan urutan khatam ke hal tanpa mengubah jumlah halaman yang sudah dibaca. */
export function pindahKhatam(p, id, acuan, hari, hal) {
  const b = bacaan(p, id, acuan, hari);
  return aturOrang(p, id, { mulai: { masa: b.masa, hal: ((((hal - 1 - b.total) % HALAMAN) + HALAMAN) % HALAMAN) + 1 } });
}
