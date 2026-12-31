/* Curated local activity ideas for Ngapain yh Gweh. */
(function () {
  'use strict';
  const groups = [
    ['Tenang sebentar', ['Tarik napas pelan selama lima menit','Dengarkan satu lagu sambil duduk','Buat minuman hangat dan nikmati tanpa layar','Rapikan satu sudut kecil kamar','Lakukan peregangan ringan di dekat meja']],
    ['Kreatif', ['Gambar benda yang ada di dekatmu','Tulis tiga paragraf cerita pendek','Buat kolase dari foto di ponsel','Coba lettering satu kalimat favorit','Rancang sampul playlist untuk lagu pilihan']],
    ['Gerak ringan', ['Jalan santai di sekitar rumah','Lakukan peregangan bahu dan leher','Ikuti gerak pemanasan sederhana','Naik turun tangga dengan tempo nyaman','Buat rutinitas gerak ringan tanpa alat']],
    ['Belajar', ['Pelajari satu istilah baru lalu catat artinya','Tonton satu materi belajar yang sudah tersimpan','Baca satu bagian buku dan tandai ide penting','Latih kosakata bahasa asing dengan kartu buatan sendiri','Cari tahu cara kerja benda yang kamu gunakan hari ini']],
    ['Sosial', ['Kirim kabar singkat kepada teman lama','Telepon keluarga untuk ngobrol sebentar','Bagikan rekomendasi lagu kepada teman','Ajak teman bertukar cerita lewat pesan suara','Tulis ucapan terima kasih untuk seseorang']],
    ['Main', ['Mainkan satu ronde gim yang sudah dimiliki','Susun puzzle atau teka-teki yang tersedia','Buat kuis kecil untuk diri sendiri','Main tebak kata bersama teman','Coba tantangan foto bertema dari benda sekitar']],
    ['Ruang & rumah', ['Susun ulang isi satu laci kecil','Bersihkan layar ponsel dan casingnya','Pilih lima barang untuk dikembalikan ke tempatnya','Rapikan folder unduhan di perangkat','Siapkan meja untuk kegiatan berikutnya']],
    ['Membaca & menulis', ['Baca artikel yang sudah kamu simpan','Tulis catatan tentang hal yang ingin diingat','Buat daftar bacaan yang ingin dicoba','Tulis ulasan singkat tentang tontonan terakhir','Salin kutipan dari buku yang sedang dibaca']],
    ['Kuliner', ['Susun ide menu dari bahan yang sudah ada','Coba resep minuman sederhana dari bahan rumah','Siapkan camilan sederhana dengan alat yang tersedia','Catat resep keluarga yang ingin kamu simpan','Buat daftar rasa yang ingin dicoba lain kali']],
    ['Alam & sekitar', ['Amati perubahan langit dari jendela','Rawat tanaman yang sudah ada di rumah','Cari bentuk awan dari tempat aman','Jalan singkat di area sekitar yang kamu kenal','Dengarkan suara lingkungan tanpa memakai earphone']],
    ['Musik', ['Buat playlist pendek untuk suasana tertentu','Cari tahu cerita di balik lagu yang kamu sukai','Nyanyikan lagu pilihan untuk diri sendiri','Latih pola ritme sederhana dengan tepuk tangan','Susun ulang lagu favorit berdasarkan suasana']],
    ['Foto & observasi', ['Foto bayangan dengan bentuk menarik','Dokumentasikan warna yang kamu temui hari ini','Ambil foto detail benda sehari-hari','Buat seri foto bertema lingkaran','Pilih foto lama dan tulis cerita di baliknya']],
    ['Fokus ringan', ['Selesaikan satu tugas kecil yang tertunda','Buat rencana sederhana untuk satu jam ke depan','Pilih satu barang yang ingin dibereskan','Catat pertanyaan yang ingin kamu cari jawabannya','Siapkan perlengkapan untuk kegiatan besok']],
    ['Relaksasi', ['Duduk tenang tanpa membuka aplikasi selama sebentar','Lakukan gerakan tangan dan pergelangan yang ringan','Bilas wajah dengan air nyaman lalu beristirahat','Baring sejenak dan lemaskan bahu','Tutup mata beberapa saat di tempat aman']],
    ['Bersama orang lain', ['Ajak orang terdekat memilih lagu bergantian','Buat daftar tontonan bersama','Main permainan kata tanpa alat','Berbagi cerita lucu yang pernah dialami','Rencanakan jalan santai bersama di waktu lain']],
    ['Digital rapi', ['Hapus tangkapan layar yang sudah tidak diperlukan','Buat album foto untuk satu tema','Matikan notifikasi yang tidak dibutuhkan','Simpan tautan penting ke daftar bacaan','Bersihkan daftar tab browser yang tidak dipakai']],
    ['Rasa ingin tahu', ['Cari jawaban atas satu pertanyaan acak','Pelajari asal-usul nama tempat yang dikenal','Bandingkan dua cara membuat sesuatu','Temukan fakta tentang hewan yang kamu sukai','Lihat peta area yang ingin kamu kunjungi kelak']],
    ['Kerajinan', ['Lipat kertas menjadi bentuk sederhana','Buat pembatas buku dari kertas bekas bersih','Perbaiki satu benda kecil dengan alat yang aman','Coba pola simpul sederhana memakai tali','Buat label untuk kotak penyimpanan']],
    ['Permainan kata', ['Buat teka-teki silang mini untuk diri sendiri','Cari kata dari huruf nama sebuah benda','Tulis lima kata yang menggambarkan harimu','Main sambung kata dengan teman','Buat cerita dengan lima kata pilihan']],
    ['Rencana santai', ['Pilih tempat lokal yang ingin dikunjungi nanti','Buat daftar film yang ingin ditonton','Pilih satu hobi untuk dicoba akhir pekan','Susun rute jalan santai di area yang dikenal','Buat daftar kegiatan sederhana untuk hari libur']],
    ['Perawatan diri', ['Siapkan pakaian nyaman untuk nanti','Isi ulang botol minum dan letakkan dekatmu','Rapikan perlengkapan mandi yang sudah ada','Pilih aktivitas ringan untuk jeda berikutnya','Duduk dan periksa apakah kamu ingin istirahat']],
    ['Eksplorasi rumah', ['Temukan benda lama dan ingat cerita terkait','Cari sudut rumah dengan cahaya yang menarik','Buat daftar benda yang bisa digunakan kembali','Susun koleksi kecil berdasarkan warna','Temukan cara baru memakai wadah yang tersedia']],
    ['Menulis kreatif', ['Tulis surat yang tidak perlu dikirim','Buat puisi pendek dari suasana sekitar','Ceritakan hari ini dalam tiga kalimat','Tulis dialog singkat antara dua benda','Mulai cerita dari kalimat pembuka pilihanmu']],
    ['Belajar praktis', ['Latih pintasan keyboard yang berguna','Pelajari satu fitur aplikasi yang sudah dipakai','Coba mengetik dengan sepuluh jari beberapa menit','Buat catatan ringkas dari satu topik','Latih perhitungan mental dengan angka sederhana']],
    ['Gerak bersama', ['Ajak teman jalan santai di tempat aman','Lakukan peregangan ringan bersama keluarga','Buat permainan lempar tangkap dengan benda lunak','Tiru gerakan sederhana dari video yang dipercaya','Jalan sebentar bersama orang yang kamu kenal']],
    ['Istirahat layar', ['Letakkan ponsel dan minum air perlahan','Lihat ke kejauhan dari tempat yang aman','Rapikan posisi duduk lalu lepaskan ketegangan','Dengarkan suara sekitar tanpa membuka layar','Ambil jeda tenang sebelum memilih kegiatan berikutnya']],
    ['Memori', ['Pilih satu foto dan tulis tanggal atau ceritanya','Buat daftar momen kecil yang ingin dikenang','Ceritakan kenangan baik kepada orang dekat','Susun foto perjalanan dalam urutan waktu','Catat nama lagu yang mengingatkanmu pada momen tertentu']],
    ['Komunitas', ['Cari kegiatan komunitas lokal yang informasinya publik','Tulis ide bantuan kecil yang bisa ditawarkan','Bagikan barang layak pakai melalui jalur tepercaya','Cari acara gratis di kanal resmi sekitar','Kirim pesan apresiasi kepada orang yang membantu']],
    ['Seni & tontonan', ['Tonton satu video pendek dari kreator yang kamu sukai','Bandingkan dua poster film dari sisi warna','Dengarkan album lama yang belum pernah dicoba','Baca sinopsis buku dari koleksi yang tersedia','Buat daftar adegan favorit dari tontonan pilihan']],
    ['Observasi diri', ['Catat hal yang membuatmu penasaran hari ini','Pilih satu kegiatan yang terasa paling ringan','Tulis apa yang ingin kamu lakukan setelah jeda','Catat hal sederhana yang membuatmu nyaman','Pilih satu aktivitas tanpa menilai hasilnya']]
  ];
  const moods = ['bosan','senang','capek','gelisah','sedih','semangat','netral'];
  const interests = ['relaksasi','seni','olahraga','belajar','sosial','game','rumah','membaca','kuliner','alam','musik','fotografi'];
  const data = [];
  groups.forEach(function (group, gi) {
    group[1].forEach(function (title, ti) {
      const idx = gi * 5 + ti;
      const solo = idx % 4 !== 0;
      const cost = 0;
      const duration = [15, 30, 45, 60, 90][idx % 5];
      const outdoor = [2, 5, 9, 24, 27].indexOf(gi) !== -1 && ti % 2 === 0;
      data.push({
        id: 'ngp-' + String(idx + 1).padStart(3, '0'), title: title,
        category: group[0], cost: cost, duration: duration,
        participants: solo ? ['solo','friends','family'] : ['friends','family'],
        location: outdoor ? ['outdoor','either'] : ['indoor','either'],
        equipment: idx % 6 === 0 ? ['phone'] : [],
        energy: idx % 4 === 0 ? 'medium' : 'low',
        moods: [moods[idx % moods.length], moods[(idx + 3) % moods.length]],
        interests: [interests[gi % interests.length]],
        prep: idx % 3 === 0 ? 'light' : 'none',
        shortVersion: duration > 30 ? 'Pilih satu bagian dan lakukan selama 10 menit.' : '',
        steps: ['Pilih tempat dan perlengkapan yang sudah tersedia.','Mulai dari langkah paling sederhana, lalu sesuaikan dengan waktumu.','Berhenti kapan pun jika kamu merasa tidak nyaman.'],
        safety: outdoor ? 'Pilih area yang dikenal, terang, dan aman. Jangan menggunakan perangkat saat menyeberang atau bergerak.' : 'Lakukan dengan nyaman. Hindari alat atau bahan yang tidak kamu kenal.',
        status: 'active'
      });
    });
  });
  window.MH = window.MH || {};
  window.MH.ACTIVITY_CATALOG = data;
})();
