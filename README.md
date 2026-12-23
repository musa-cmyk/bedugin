# Bedugin

Planner, waktu buka, dan hiburan Ramadan untuk semua umur. Situs statis, tanpa akun, tanpa pelacakan.

**Situs:** https://musa-cmyk.github.io/bedugin/

## Mengganti tanggal setelah sidang isbat

1. Buka `data/tanggal.json` di GitHub, lalu tekan ikon pensil. Bisa dari HP.
2. Pada `pemerintah`, sesuaikan `mulai`. Setelah sidang isbat Syawal, sesuaikan juga `lebaran`.
3. Ubah `pasti` menjadi `true` setelah kedua tanggal resmi, lalu tekan Commit changes. Situs terbit ulang sendiri dalam beberapa menit.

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
