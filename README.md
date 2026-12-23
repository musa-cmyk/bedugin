# Bedugin

Planner, waktu buka, dan hiburan Ramadan untuk semua umur. Situs statis, tanpa akun, tanpa pelacakan.

**Situs:** https://musa-cmyk.github.io/bedugin/

## Mengganti tanggal setelah sidang isbat

Buka `data/tanggal.json` di GitHub, lalu tekan ikon pensil. Bisa dari HP. Yang diubah hanya bagian `pemerintah`.

**Setelah isbat awal Ramadan**
- Tanggalnya sama: ubah `mulaiPasti` menjadi `true`.
- Tanggalnya bergeser, maju atau mundur: geser `mulai` dan `lebaran` sebanyak hari yang sama, lalu `mulaiPasti` menjadi `true`.

**Setelah isbat Lebaran**
- Sesuaikan `lebaran`, lalu ubah `lebaranPasti` menjadi `true`.

Tekan **Commit changes**. Situs terbit ulang dalam beberapa menit. Kalau tulisannya salah, penerbitan dibatalkan dan situs lama tetap jalan; alasannya ada di tab Actions.

Catatan planner pengguna menempel pada tanggal masehi, jadi tidak hilang ketika tanggal digeser.

## Menerbitkan

Di Settings → Pages, pilih sumber **GitHub Actions**. Setiap perubahan di `main` diuji lalu diterbitkan.

## Mengirim pemberitahuan

Tambahkan entri di `meta/info.json` dengan `id` baru. Pengguna melihatnya di lonceng. Jenis `penting` langsung terbuka saat situs dibuka.

## Mengembangkan

Perlu Node 22.12 atau lebih baru.

    npm install
    npm test
    npm run dev

Hitungan ada di `src/lib/` sebagai fungsi murni. Waktu salat dicocokkan dengan contoh jadwal Kemenag 2026 di `tests/salat.test.mjs`.

## Lisensi

Kode: GPL-3.0-or-later dengan ketentuan atribusi di `NOTICE`. Komponen pihak ketiga: Astro (MIT), adhan (MIT), Lucide (ISC), Plus Jakarta Sans dan Bricolage Grotesque (OFL).

Dibuat oleh musa-cmyk · Ruang Digital. Dukung: https://saweria.co/pixeldev
