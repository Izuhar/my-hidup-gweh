# Changelog — my hidup gweh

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
