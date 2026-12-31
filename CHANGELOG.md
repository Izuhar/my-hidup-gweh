# Changelog — my hidup gweh

## v2.5 — 1 Januari 2027

### Dashboard harian dan koneksi modul

- Ringkasan menampilkan pengeluaran hari ini, habit yang belum dilakukan, mood terbaru, target berjalan, ide aktivitas lokal, dan catatan cepat.
- Quick Add bisa langsung membuat tugas, pengeluaran, pemasukan, habit, catatan, dan check-in mood.
- Tugas dan habit dapat dihubungkan ke target; progres target otomatis memperhitungkan penyelesaian habit yang terhubung.
- Penjelasan penyimpanan membedakan koneksi internet dari sinkronisasi cloud. Data tetap lokal dan dapat dicadangkan lewat Pengaturan.
- Backup JSON menyertakan catatan cepat. Foto Vision Board tetap disimpan lokal terpisah dan tidak masuk ke file JSON.
- Cache aplikasi diperbarui ke v2.25.

### Perbaikan tampilan Vision Gweh

- Input tahun dan tombol toolbar diberi warna teks eksplisit agar terbaca di tema gelap maupun terang.
- Elemen papan berada di atas dekorasi scrapbook supaya tidak tertutup.
- Cache aset halaman diperbarui ke v35.

---

## v2.4 — 1 Januari 2027

### Vision Gweh

Modul vision board tahunan dengan editor lokal dan penyimpanan gambar di perangkat.

- Buat beberapa board, edit elemen teks, kutipan, foto, stiker, dan kategori di canvas.
- Geser, ubah ukuran, putar, atur urutan lapisan, ubah warna, dan urungkan perubahan.
- Isi Word of the Year, motto, serta hal yang ingin dilawan, ditinggalkan, dan dijaga.
- Susun rencana untuk 12 bulan dengan tema, fokus, dan checklist.
- Lihat target aktif dari Target Gweh, arsipkan board, dan ekspor PNG/JPG.
- Gambar tersimpan di IndexedDB lokal. Metadata board masuk backup JSON; file gambar tidak ikut backup.
- Schema naik ke v6 dengan migrasi otomatis untuk data sebelumnya.

### Buat Isi Board otomatis

Generator berjalan di perangkat dan tidak memanggil API AI eksternal. Pilih satu sumber:

- Deskripsi visi yang ditulis pengguna.
- Target aktif yang sudah ada di Target Gweh.

Generator membuat draft kata tahun, motto, kategori, teks target, stiker, dan komposisi scrapbook. Komposisi memakai kertas catatan miring, label kategori, aksen tematik, dan foto lokal yang sudah ada di board. Semua elemen tetap bisa diedit.

### Perbaikan Vision Gweh

- Board baru tersimpan saat formulir dikirim.
- Field tahun dan editor memakai warna input yang terbaca di tema gelap maupun terang.
- Autosave tidak lagi membawa editor kembali ke daftar board.
- Tombol toolbar dan panel properti diberi label serta kontras yang jelas.
- Teks dan kutipan kini bisa diedit lewat tombol **Ubah Tulisan**.

### Service Worker

Cache diperbarui ke v2.24 untuk memuat file generator dan perbaikan Vision Gweh.

---

## v2.3 — 31 Desember 2026

### Fitur baru

**Ngapain yh Gweh** `9b31328`
Modul baru untuk menemukan ide kegiatan sesuai kondisi saat ini.

- 150 kegiatan terkurasi dalam 30 tema: santai, kreatif, belajar, sosial, gerak ringan, kuliner, alam, musik, menulis, dan lainnya.
- Form input kondisi: mood, batas biaya, durasi, peserta, lokasi, energi, dan peralatan.
- Mesin rekomendasi lokal dengan 5 aturan keras: kegiatan yang melanggar batas biaya, durasi, peserta, lokasi, atau peralatan tidak akan muncul di hasil.
- Tombol **Cari kegiatan** untuk rekomendasi teratas, tombol **Surprise Me** untuk satu pilihan acak dari pool yang belum selesai.
- Simpan kegiatan ke **Wishlist**, lihat dan kelola di tab Wishlist.
- Catat kegiatan ke **Riwayat** dengan status: sedang dilakukan, selesai, dilewati, atau dihentikan.
- Feedback per kegiatan: Cocok, Menarik, atau Kurang cocok.
- Tombol **Hapus data kegiatan** di dalam modul untuk menghapus kondisi terakhir, wishlist, dan riwayat.
- Data tersimpan lokal dan ikut tercadangkan serta dipulihkan bersama data modul lain.
- Modul muncul di sidebar, sheet Lainnya, dan Settings modul aktif.
- Service Worker diperbarui ke v2.16 dengan precache untuk kedua file baru.

**Notifikasi OS untuk pengingat** `05068f1`
Pengingat tugas dan habit sekarang bisa muncul sebagai notifikasi OS meski tab tidak aktif.

- Tombol **Izinkan notifikasi OS** di Pengaturan → Pengingat. Muncul selama izin belum diberikan; hilang otomatis setelah diizinkan.
- Status izin ditampilkan: diizinkan (hijau), ditolak (merah dengan panduan aktifkan di browser), atau tidak didukung.
- Kalau izin ditolak atau browser tidak mendukung, toast di dalam aplikasi tetap berjalan seperti sebelumnya.

### Perbaikan

**Label modul** `204937a`
Semua judul modul yang masih memakai "Saya" diganti jadi "Gweh":
Tugas Gweh, Uang Gweh, Habit Gweh, Mood Gweh, Target Gweh.

---

## v2.2 — 30 Desember 2026

Kalender terpadu, pencarian global, laporan bulanan, filter wallet.

## v2.1 — 29 Desember 2026

Schema versioning, backup v2, notifikasi SW, pause habit, wallet, search, kalender, laporan.
