<p align="center"><a href="https://musa-cmyk.github.io/bedugin/"><img src="docs/gambar/banner.webp" width="100%" alt="Bedugin di laptop dan HP: hitung mundur buka puasa dan planner Ramadan"></a></p>

<p align="center"><a href="https://musa-cmyk.github.io/bedugin/"><img src="docs/gambar/tombol-buka.webp" height="62" alt="Buka aplikasi Bedugin"></a></p>

# Bedugin

Web app Ramadan untuk serumah: jadwal imsakiyah, planner ibadah, doa, target khatam, kiblat, kuis keluarga, dan game. Gratis, tanpa iklan, dan tanpa akun.

Dibuat oleh **musa-cmyk · Ruang Digital** · [Dukung pengembangan](https://saweria.co/pixeldev) · [Lisensi GPL-3.0-or-later + NOTICE](#lisensi)

## Cara pakai

<picture>
  <source media="(max-width: 700px)" srcset="docs/gambar/langkah-hp.webp">
  <img src="docs/gambar/langkah.webp" width="100%" alt="Empat langkah. 1: pilih kota di Pengaturan. 2: lihat hitung mundur buka di Beranda. 3: isi planner setiap anggota keluarga. 4: pasang pengingat agenda ke kalender HP.">
</picture>

## Membantu ibadah

<picture>
  <source media="(max-width: 700px)" srcset="docs/gambar/ibadah-hp.webp">
  <img src="docs/gambar/ibadah.webp" width="100%" alt="Empat alat ibadah: jadwal imsakiyah sebulan, doa berbuka dengan arti dan sumbernya, target khatam per hari, dan arah kiblat.">
</picture>

## Main bareng setelah tarawih

<picture>
  <source media="(max-width: 700px)" srcset="docs/gambar/hiburan-hp.webp">
  <img src="docs/gambar/hiburan.webp" width="100%" alt="Pengaturan pemain kuis, satu soal kuis yang sudah dijawab, game Cocokkan Kartu, dan game Tangkap Takjil.">
</picture>

## Langitnya mengikuti waktu

Warna dan isi Beranda berganti saat sahur, siang, sore, dan malam.

<picture>
  <source media="(max-width: 700px)" srcset="docs/gambar/langit-hp.webp">
  <img src="docs/gambar/langit.webp" width="100%" alt="Beranda Bedugin saat sahur, siang, sore, dan malam. Sahur dan malam memakai tema gelap.">
</picture>

## Tampilan di laptop

**Planner, tema terang**

<img src="docs/gambar/laptop-planner.webp" width="100%" alt="Planner Bedugin di laptop dengan sepuluh hari puasa tercatat">

**Beranda, tema gelap**

<img src="docs/gambar/laptop-gelap.webp" width="100%" alt="Beranda Bedugin di laptop pada malam hari dengan tema gelap">

<sub>Layar diambil langsung dari aplikasinya, dengan jam yang disetel ke Ramadan 2027. Nama dan catatan di dalamnya hanya contoh.</sub>

## Fitur

| | Keterangan |
|---|---|
| Waktu salat, imsak, dan buka | 101 kota di 38 provinsi |
| Jadwal imsakiyah | Sebulan penuh, bisa dicetak |
| Pengingat sahur dan buka | Semua hari masuk ke kalender HP sekaligus |
| Doa dan niat | 9 bacaan dengan latin, arti, dan sumber |
| Target khatam | Halaman per hari, tersambung ke planner |
| Tasbih | Target 33, 100, atau bebas |
| Zakat fitrah dan fidyah | Harga beras dan nilainya bisa diganti |
| Arah kiblat | Derajat per kota, kompas di HP yang mendukung |
| Acuan tanggal | Pemerintah atau Muhammadiyah |
| Planner remaja dan dewasa | Puasa, salat, tarawih, tilawah, sedekah, dan target sendiri |
| Planner anak | Stiker puasa penuh atau setengah hari, salat, dan satu kebaikan |
| Beberapa nama di satu HP | Ada, sampai 12 nama |
| Puasa pengganti | Dihitung dari hari yang tidak puasa |
| Kuis keluarga | 150 soal dalam lima tema, 1 sampai 6 pemain |
| Game | Tangkap Takjil, Cocokkan Kartu, Susun Ketupat |
| Tontonan | 15 tautan resmi, dengan Mode Anak |
| Jadwal acara TV Ramadan 2027 | Belum, menunggu diumumkan stasiun TV |
| Agenda dan pengingat | Kalender HP atau Google Calendar |
| Dipakai tanpa internet | Ada, setelah dibuka sekali |
| Cadangan planner | Ada, disimpan sebagai berkas |
| Tema terang dan gelap | Ada |

Waktu salat dihitung di perangkatmu dan bisa berbeda sedikit dari jadwal setempat. Ikuti azan atau jadwal resmi di daerahmu.

Lafal niat mengikuti kebiasaan mazhab Syafi'i. Angka zakat dan fidyah memakai ketetapan BAZNAS 2026 sebagai nilai awal.

Isi planner hanya tersimpan di browser yang kamu pakai dan tidak dikirim ke mana pun. Simpan cadangan lewat **Pengaturan** sebelum ganti HP atau membersihkan browser.

## Memasang di layar utama

Bedugin bisa langsung dipakai di browser. Kalau ingin ikonnya ada di layar utama:

- **Android (Chrome):** buka menu titik tiga, lalu pilih **Tambahkan ke layar utama** atau **Instal aplikasi**.
- **iPhone (Safari):** tekan tombol **Bagikan**, lalu pilih **Tambah ke Layar Utama**.
- **Laptop (Chrome atau Edge):** tekan ikon pasang di kolom alamat.

## Dukung proyek ini

Bedugin gratis, tanpa iklan, dan open source. Kalau terbantu, dukung pengembangannya lewat **[Saweria](https://saweria.co/pixeldev)**. Tidak ada fitur yang dikunci.

<a href="https://saweria.co/pixeldev"><img src="public/qr-saweria.png" width="180" alt="Kode QR menuju halaman Saweria"></a>

## Untuk pengelola

<details>
<summary><b>Mengganti tanggal setelah sidang isbat</b></summary>

Buka [`data/tanggal.json`](data/tanggal.json) di GitHub, lalu tekan ikon pensil. Bisa dari HP. Yang diubah hanya bagian `pemerintah`.

**Setelah isbat awal Ramadan**
- Tanggalnya sama: ubah `mulaiPasti` menjadi `true`.
- Tanggalnya bergeser, maju atau mundur: geser `mulai` dan `lebaran` sebanyak hari yang sama, lalu `mulaiPasti` menjadi `true`.

**Setelah isbat Lebaran**
- Sesuaikan `lebaran`, lalu ubah `lebaranPasti` menjadi `true`.

Tekan **Commit changes**. Situs terbit ulang dalam beberapa menit. Kalau tulisannya salah, penerbitan dibatalkan dan situs lama tetap jalan; alasannya ada di tab Actions.

Catatan planner pengguna menempel pada tanggal masehi, jadi tidak hilang ketika tanggal digeser.

</details>

<details>
<summary><b>Mengisi jadwal acara TV</b></summary>

Buka [`data/acara.txt`](data/acara.txt), tekan ikon pensil, lalu tambah satu baris untuk setiap acara:

    2027-02-08 | 03:00 | WIB | Nama acara | Nama stasiun | semua | https://alamat-resmi

Usia diisi `anak`, `semua`, `remaja`, atau `dewasa`. Kalau ada baris yang salah, penerbitan batal dan nomor barisnya tertulis di tab Actions.

</details>

<details>
<summary><b>Memperbaiki soal kuis</b></summary>

1. Buka [halaman soal](https://musa-cmyk.github.io/bedugin/tinjau/), cari soalnya, lalu tekan **Perbaiki**. Saat bermain kuis, tombol **Soal ini keliru** membuka soal yang sama.
2. Ubah isinya, tekan **Kirim perbaikan**, lalu tekan **Create** di GitHub.

Kiriman dari akun pemilik repo diuji, dipasang, dan diterbitkan otomatis. Kiriman orang lain masuk ke tab Issues; beri label `setuju` untuk memasangnya, atau tutup untuk menolak. Riwayat perubahannya ada di [`data/kuis.txt`](data/kuis.txt).

Untuk menyembunyikan satu tema agama, ganti `sudah` menjadi `belum` pada baris judul temanya di berkas itu.

</details>

<details>
<summary><b>Mengirim pemberitahuan</b></summary>

Tambahkan entri di [`meta/info.json`](meta/info.json) dengan `id` baru. Pengguna melihatnya di lonceng. Jenis `penting` langsung terbuka saat situs dibuka.

</details>

<details>
<summary><b>Menerbitkan dan mengembangkan</b></summary>

Di Settings → Pages, pilih sumber **GitHub Actions**. Setiap perubahan di `main` diuji lalu diterbitkan, kecuali perubahan yang hanya menyentuh `README.md` dan `docs/`.

Perlu Node 22.12 atau lebih baru.

    npm install
    npm test
    npm run dev

Hitungan ada di `src/lib/` sebagai fungsi murni. Waktu salat dicocokkan dengan contoh jadwal Kemenag 2026 di `tests/salat.test.mjs`.

</details>

<details>
<summary><b>Memperbarui gambar di README</b></summary>

Lakukan setiap kali tampilan aplikasi berubah. Perlu Python dengan `playwright` dan `pillow`.

    npm run build
    python3 docs/gambar/potret.py /tmp/potret
    python3 docs/gambar/susun.py /tmp/potret

Kalau Chromium bawaan Playwright belum terpasang, isi `CHROME` dengan lokasi Chrome di komputermu.

</details>

## Lisensi

Bedugin berlisensi **GNU GPL-3.0-or-later** ([LICENSE](LICENSE)) dengan **ketentuan tambahan pasal 7(b)** di [NOTICE](NOTICE). Salinan dan karya turunan wajib tetap menampilkan atribusi **"Dibuat oleh musa-cmyk · Ruang Digital"** beserta tautan ke repositori ini di layar Tentang.

<details>
<summary><b>Komponen pihak ketiga</b></summary>

| Komponen | Lisensi |
|---|---|
| Astro | MIT |
| adhan | MIT |
| Lucide | ISC |
| Plus Jakarta Sans, Bricolage Grotesque, Noto Naskh Arabic | OFL |

</details>
