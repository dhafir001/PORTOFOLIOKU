# M. Dhafir Hawari

Portofolio 3D bergaya pixel art dalam bahasa Indonesia. Perjalanan menyusuri dermaga, kampus, sekolah dasar di Peureulak, stadion, Bioskop Senja, Lab Komputer, Rumah Penghargaan, kamar Dhafir, pelabuhan malam, dan Sirkuit Senja. Situs hasil build berjalan seluruhnya di browser.

## Menjalankan di Windows

1. Jika memakai ZIP, ekstrak semua isinya ke folder yang bisa ditulis.
2. Klik dua kali **JALANKAN.bat**. Tunggu hingga browser terbuka. Biarkan jendela terminal tetap terbuka selama melihat situs.
3. Gulir perlahan atau tekan **▶** di pojok kanan atas untuk memulai tur otomatis. Ikon not musik mengatur lagu latar. Ikon pengeras suara mengatur efek suara secara terpisah.
4. Tekan **Ctrl+C** di terminal untuk berhenti.

Internet diperlukan saat ada unduhan baru. Peluncur memakai Windows PowerShell, Node.js, dan npm. Jika Node.js yang sesuai atau npm belum ada, peluncur mengambil Node.js 24.14.0 untuk Windows x64 atau ARM64 dari nodejs.org, memeriksa SHA-256, kemudian mengekstraknya ke `.runtime`. Perubahan PATH hanya berlaku selama proses berjalan. Paket proyek mengikuti `package-lock.json` dan diperiksa lagi pada peluncuran berikutnya.

Alamat lokal muncul di terminal. Vite memilih port lain jika port awal sedang dipakai. Jika koneksi terputus, jalankan ulang berkas BAT setelah tersambung kembali.

## Kontrol

- Di HP, usap ke atas untuk maju dan ke bawah untuk mundur. Jarak dan laju usapan mengikuti guliran bawaan browser. Saat jari diangkat, gerakan melambat secara alami. Sentuhan tidak memicu petasan. Usap saat tur atau perpindahan otomatis untuk mengambil alih.
- Di komputer, gulir dengan roda mouse atau gunakan panah atas dan bawah. Saat terus digulir, karakter bergerak 25% lebih cepat daripada tur otomatis.
- Tombol putar dan jeda mengatur tur. Guliran manual menghentikan tur. Gunakan panah kiri dan kanan untuk berpindah adegan.
- Menu tiga garis menyediakan pintasan ke setiap bagian. **Berenang di teluk** memutar perjalanan mulai dari kampus. Karakter terjun ke air sebelum sekolah dasar dan sekali lagi menjelang pelabuhan malam.
- Pilih **Wisuda Unsam** untuk mengikuti karakter masuk ke aula Universitas Samudra, mengenakan toga, menaiki tangga panggung dan menerima ijazah. Saat acara berlangsung, mahasiswa dan dosen bertepuk tangan. Tur berhenti saat karakter mengangkat ijazah. Ketuk papan panggung untuk membaca rincian pendidikan, lalu gulir untuk kembali ke dermaga.
- Tambahkan `#wisuda` di akhir alamat situs untuk langsung menuju pintu kampus. Ketuk pintu ganda untuk memulai acara dengan musik atau gulir sendiri. Jika pengurangan gerak aktif, pintasan langsung menuju informasi pendidikan.
- Pilih **Survei Tugas Akhir** atau buka alamat situs dengan akhiran `#survei` dan ketuk zebra cross. Karakter memakai rompi, mengamati lalu lintas, lalu mencatat di papan catatan. Murid menunggu kendaraan berhenti sebelum menyeberang. Tur berhenti di papan penelitian. Ketuk papan untuk membaca judul lengkap. Saat pengurangan gerak aktif, pintasan langsung menuju papan.
- Pilih **Experience** untuk mengikuti survei sampai kerja praktik atau **Kerja Praktik Stadion** untuk langsung ke gerbang proyek. Karakter memakai helm dan rompi K3, melintasi gerbang, mengamati pekerjaan, lalu mencatat progres. Tur berhenti di papan kerja praktik tiga bulan. Ketuk papan untuk membaca rincian. Gulir lagi untuk keluar menuju bioskop.
- Saat mengatur perjalanan sendiri, ketuk gerbang untuk mengikuti kunjungan otomatis. Tambahkan `#stadion` pada akhir alamat situs untuk langsung membuka gerbang proyek. Suara mesin, gerbang, palu dan alarm mundur mengikuti aktivitas proyek. Ikon pengeras suara bisa mematikan efek tersebut tanpa menghentikan musik.
- Pilih **Projects** untuk memulai pemutaran otomatis di Bioskop Senja. Karakter membeli tiket, masuk ke Studio 01, dan duduk di A1. Tirai terbuka dan tujuh proyek tampil bergantian. Pemutaran berhenti pada proyek terakhir. Tekan **▶** atau gulir lagi untuk melanjutkan perjalanan.
- Saat menjelajah sendiri, ketuk loket **Beli Tiket** untuk menonton otomatis atau gulir untuk mengatur gerakan karakter sendiri. Tiket hanya bagian dari animasi. Tidak ada transaksi uang.
- Pilih **Lab Komputer** atau **Skills & Certs**. Karakter masuk, duduk dan mulai mengetik. Ketuk tab pada monitor untuk memilih bidang, lalu ketuk tulisan untuk membaca uraian lengkap. Alamat dengan akhiran `#lab` membuka halaman depan lab. Ketuk pintu untuk memulai kunjungan.
- Buka `#teluk` untuk berjalan dari kampus ke dermaga berlampu. Lanjutkan menggulir untuk berenang menuju SD.
- Pilih **Rumah Penghargaan** di menu atau buka `#penghargaan` dan ketuk pintu kayu. Kamera bergerak lurus mengikuti karpet. Gulir untuk menggeser tiga bingkai di rel antara kedua piala. Ketuk sertifikat yang berhenti di tengah untuk membaca rincian dari UIN Syarif Hidayatullah Jakarta, Cisco Networking Academy, dan AttackIQ. Isi plakat berasal dari `src/content.ts`.
- Pilih **Curriculum Vitae** untuk mengikuti Dhafir ke kamar. Alamat dengan akhiran `#cv` mengarah ke pintu kamar. Ketuk pintu atau gulir untuk masuk. Sesudah menulis, Dhafir menyembunyikan amplop. Tur lengkap berhenti di sini untuk memberi waktu memilih.
- Pilih **Ajak tinju** untuk memulai ronde. Klik, ketuk, atau gunakan spasi pada arena untuk memukul. Pukulan beruntun dapat ditangkis. Saat tanda kuning muncul, ketuk untuk membalas dengan dua poin. Jika kehabisan empat hati, pilih **Tanding lagi**. **Batal** atau Esc membawa Anda ke pilihan awal.
- Pilih **Angkat & lempar** untuk melontarkan Dhafir melewati pintu belakang ke laut. Kedua pilihan membuka hadiah berupa CV. Gunakan **Baca CV langsung** untuk melewati permainan. Pembaca mendukung zoom, membuka PDF, dan mengunduhnya. Berkas ini dapat diakses publik oleh siapa pun yang memiliki URL situs. Pilih **Main lagi** untuk mencoba pilihan lain atau lanjutkan ke pelabuhan.
- Musik dan efek suara disiapkan otomatis. Jika browser memblokir audio, klik, ketuk atau tekan tombol untuk mengaktifkannya. Musik dan efek memiliki sakelar sendiri. Musik melunak saat penyerahan ijazah dan berganti ketika mendekati dan meninggalkan bioskop. Pilihan untuk mematikan suara berlaku sampai halaman dimuat ulang.
- Saat menelusuri peta secara manual, lepaskan guliran maju di tengah adegan renang agar karakter otomatis menuntaskannya hingga naik ke dermaga. Jeda atau gulir kembali untuk mengambil alih.
- Klik atau ketuk bagian kosong peta untuk melompat. Spasi juga bisa digunakan saat fokus berada di peta. Kamera mengikuti arah mouse.
- Tekan tulisan di dinding untuk membuka rincian. Ketuk foto ketika kertas terbuka penuh untuk melihat potret pixel art berukuran 1254 × 1254 piksel.
- Di bioskop, tekan gambar pada layar untuk memperbesar tangkapan layar asli. Empat gambar Marginalia, satu Monotone, dan satu TamaNest diambil dari folder `assets`. Untuk Marginalia gunakan panah di galeri. Esc menutup tampilan detail.
- Pilih **Contact** untuk melihat Dhafir naik ke kapal dan melambaikan tangan. Jika guliran maju berhenti di jalur naik kapal, Dhafir menuntaskan langkahnya secara otomatis. Pilih **Cobain Minigame** untuk bermain atau **Tetap di Pelabuhan** untuk menikmati pemandangan dengan tombol yang lebih ringkas. Minigame tetap bisa dibuka kapan saja dari dek.
- Ketuk papan **Hubungi Saya** di kapal atau tombol **Kontak** untuk mengakses Email, WhatsApp atau GitHub. Email membuka aplikasi surel bawaan dengan alamat penerima terisi. Situs berjalan tanpa database.
- Untuk melihat perjalanan dari dermaga, buka alamat lokal dengan akhiran `#kapal`, lalu gulir atau tekan **▶**. Akhiran `#contact` langsung membuka pilihan di kapal.

## Minigame di kapal

Pilih **Cobain Minigame**. Ketuk salah satu dari 20 kartu bergambar atau pindahkan sorotan dengan tombol arah lalu tekan **Enter**. Gunakan **P** untuk menjeda permainan dan **Esc** untuk kembali ke daftar. Ketuk **Kapal** atau tekan **Esc** lagi untuk kembali ke dek. Rekor tersimpan di browser pada perangkat yang digunakan jika penyimpanan lokal diizinkan.

| Permainan | Cara main |
| --- | --- |
| Sirkuit Senja | Kapal membawa pemain ke sirkuit 2,16 km. Salip empat lawan dengan tombol arah atau A dan D. Mobil berakselerasi otomatis. Ketuk Nitro atau tekan Spasi. Lewati strip biru untuk mengisi nitro. |
| Mancing Mania | Ketuk layar atau tekan Spasi saat arah kail pas. Tahan untuk menarik ikan. Lepas sejenak saat tali merah. Ikan emas bernilai 50 poin. Saat kail masih berayun, tekan E atau pilih **Laut dalam** untuk melewati ikan kecil. Tuna raksasa bernilai 120 poin dan hiu 200 poin. Pilih lagi untuk mengembalikan kail biasa. |
| Endless Runner | Ketuk atau tekan Spasi untuk melompat. Lompat lagi saat di udara untuk melewati rintangan tinggi. Ambil koin dan perisai. |
| Slingshot Basketball | Tarik ke kiri bawah dan lepaskan untuk melempar. Di keyboard, ubah arah dan tenaga dengan tombol panah, lalu tekan Spasi. Ada sepuluh tembakan. |
| Pukul Tikus Tanah | Ketuk tikus atau tekan angka 1 sampai 9 sesuai posisi lubang. Cari tikus bermahkota dan hindari bom. |
| Coin Flip Duel | Pilih bintang atau bulan. Kapten Bayu mendapat sisi lainnya. Pemain pertama yang mencapai tiga poin menang. |
| Perang Zombie | Gunakan WASD, panah, atau tombol arah layar untuk bergerak. Ambil kotak suplai untuk mendapat nyawa dan mengisi bom. Tahan layar untuk membidik. Tahan Tembak atau Spasi untuk menyasar musuh terdekat. Ketuk Bom atau tekan B untuk menyerang seluruh gelombang. Bertahan sampai musuh besar di gelombang kelima. |
| Capit Boneka | Tahan tombol arah untuk menggeser capit, lalu tekan Spasi. Bisa juga geser di layar dan lepaskan di atas boneka. Ada enam kesempatan. |
| Coin Flip | Tahan dan lepaskan tombol lempar atau Spasi. Coba pecahkan rekor kemunculan sisi yang sama secara beruntun. |
| Tinju Senja | Pilih satu dari 24 petinju lewat dua tab dan pilih satu dari enam ring. Pratinjau mengikuti pilihan ring. A dan D untuk melangkah, J untuk jab, K untuk hook, L untuk memukul badan. Tahan S untuk blok atau tekan W untuk mengelak. Bar kuning menunjukkan stamina. Menang lewat KO atau poin setelah tiga ronde. |
| Cerdas Cermat | Ketuk jawaban atau tekan A–D atau angka 1–4. Tiap level berisi lima soal. Perlu tiga jawaban benar untuk level 1–10 dan empat untuk level 11–20. Peta level dan riwayat 120 soal terakhir disimpan di browser jika diizinkan. |
| Panco | Main berdua di satu perangkat atau pilih satu dari tiga tingkat NPC. Ketuk nama P1 atau P2 untuk mengganti karakter lokal. Setelah hitung mundur, ketuk berulang kali. P1 memakai Spasi dan P2 memakai Enter. Pada HP, gunakan tombol kiri dan kanan secara bersamaan. Rebut dua ronde untuk menang. |
| Bola Nusantara | Pilih tim kamu serta lawan NPC dari 20 klub. Main 4 lawan 4 selama 75 detik atau sampai 3 gol. Geser di lapangan atau gunakan WASD dan panah. Tahan J untuk mengisi tenaga tembakan dan lepas untuk menendang. K untuk oper. Saat bertahan, J untuk tekel dan K untuk ganti pemain. |
| Bowling Blitz | Geser bola ke atas untuk membidik langsung. Bisa juga pilih posisi dengan panah, pilih putaran dengan E, lalu tahan Spasi dan lepas saat garis bidik pas. Main 10 frame dengan bonus strike dan spare. |
| Badminton Kilat | Panah kiri dan kanan untuk bergerak. Gunakan J untuk lob, K untuk drop, dan L untuk smash saat kok masih tinggi. Servis dengan Lob atau Drop. Pemain pertama yang mencapai 7 poin menang. |
| Skuadron Langit | Geser pesawat atau pakai WASD dan panah. Senjata utama menembak otomatis. Spasi untuk bom dan K untuk rudal pelacak. Ambil tanda panah untuk memperkuat meriam dan tanda tambah untuk memperbaiki pesawat. Kalahkan bos pada gelombang kelima. |
| 8-Ball Pixel | Ketuk sasaran atau bidik dengan panah kiri dan kanan. Tahan dan lepas Spasi atau Sodok untuk mengatur tenaga. Bisa juga tarik dari bola putih lalu lepas. Masukkan kelompok bola kamu, lalu bola 8. Memasukkan bola 8 terlalu awal atau disertai pelanggaran membuatmu kalah. |
| Kebun Penjaga | Pilih Cabai, Mint, Durian, atau Delima dengan kartu atau angka 1–4. Ketuk petak atau gunakan tombol arah dan Spasi. Tanda seru menunjukkan jalur kedatangan hama. Cabut mengembalikan separuh biaya bibit. Tekan B untuk memanggil badai saat tenaga penuh. Lindungi benteng selama 5 gelombang. |
| Dapur Rasa | Pilih resep pertama dari 24 menu. Ketuk 3 bahan pesanan atau tekan angka 1–6. H untuk bantuan. Ketuk Masak atau Aduk berulang kali dengan Spasi, lalu tekan Saji atau Enter saat penanda masuk zona hijau. Selesaikan enam pesanan sebelum waktu masing-masing habis. |
| Pacuan Legenda | Pilih satu dari 12 kuda dan satu dari tiga trek. Balapan 600 m melawan tiga joki NPC. Tahan Pacu atau Spasi untuk sprint dan lepaskan untuk memulihkan stamina. Tekan panah atas untuk melompati rintangan. Gunakan E untuk jurus kuda saat tenaga penuh. |

Sumber menu dan permainan ada di `src/arcade`. Bank soal di `src/arcade/questions.ts` memadukan 220 pasangan pengetahuan yang ditanyakan dua arah dan 24 pola hitungan dengan angka acak. Balap mobil memakai `src/race.ts` dan `src/speedway.ts`.

## Build dan publikasi

- Di PowerShell, jalankan `.\JALANKAN.bat -Build` untuk memeriksa TypeScript dan menghasilkan folder statis `dist`. Opsi `-NoOpen` menjalankan server pengembangan tanpa membuka tab.
- Di sistem lain dengan Node.js 22.13+ atau 24+, gunakan `npm ci`, lalu `npm run dev` atau `npm run build`. Gunakan `npm run preview` untuk melihat hasil build melalui HTTP.
- Di repositori GitHub, pilih **Settings → Pages → Source → GitHub Actions**. Workflow `.github/workflows/pages.yml` membangun proyek setiap kali cabang `main` diperbarui dan hanya menerbitkan isi `dist`. Untuk menerbitkan ulang, pilih **Actions → Deploy portfolio → Run workflow → main**.
- Alamat sekarang [dhafir001.github.io/portofolioni/](https://dhafir001.github.io/portofolioni/) memakai jalur aset relatif. Jika konsol menampilkan 404 untuk `/src/main.tsx`, periksa kembali sumber Pages. Berkas `index.html` di akar repositori perlu diproses Vite sebelum diterbitkan.
- Berkas foto asli `assets/foto.png` tidak diperlukan untuk build. Simpan secara pribadi. Folder `.runtime`, `node_modules`, `tmp`, dan `dist` diabaikan Git.

## Profil dan pencarian

- **Menu → Profil & Proyek Dhafir** membuka ringkasan pendidikan, kerja praktik, tujuh proyek, CV dan kontak. Teks berasal dari `index.html` dan dapat dibaca tanpa JavaScript. Sesuaikan ringkasan ini saat memperbarui proyek.
- Build produksi lokal dan GitHub Actions menggunakan `https://mdhafirhawari.my.id/` untuk canonical, sitemap, dan metadata berbagi. Setelah domain dimiliki, verifikasi kepemilikan di GitHub, hubungkan domain di **Settings → Pages → Custom domain**, atur DNS dan aktifkan HTTPS. Biarkan sumber Pages tetap **GitHub Actions**.
- Untuk mengganti alamat utama di kemudian hari, ubah `SITE_URL` di workflow, nilai bawaan di `vite.config.ts`, serta alamat pemeriksaan di `scripts/check-seo.mjs`.
- `scripts/seo.ts` menyiapkan canonical, metadata berbagi, data terstruktur, `robots.txt` dan `sitemap.xml`. Publikasikan seluruh isi `dist` di alamat yang sesuai. Setelah domain aktif, verifikasi kepemilikannya di [Google Search Console](https://search.google.com/search-console), kirim `sitemap.xml` melalui menu Sitemaps dan periksa beranda melalui Inspeksi URL.
- Jika memakai hosting sendiri, ekstrak isi `mdhafirhawari.my.id-hosting.zip` ke direktori utama situs. Pastikan `index.html` langsung terbuka di `https://mdhafirhawari.my.id/` tanpa login. Aktifkan HTTPS dan arahkan variasi alamat lain ke alamat utama.
- Setelah situs tayang, klik dua kali **CEK-SEO.bat** di folder proyek. Pemeriksaan ini mengambil beranda publik, memeriksa respons HTTP, larangan indeks, alamat utama, sitemap dan ikon situs. Untuk memeriksa berkas lokal, jalankan `JALANKAN.bat -Build` atau `node scripts/check-seo.mjs` setelah build. Hasil OK menunjukkan pemeriksaan teknis lolos. Lihat [Inspeksi URL di Search Console](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl) untuk status indeks Google dan permintaan pengindeksan.
- Ikon tab, ikon layar utama HP, dan `favicon.ico` tersedia di `public`. Untuk menggambar ulang ikon setelah mengubah sprite, jalankan `node scripts/icons.mjs`. Gambar `portrait.png` tetap digunakan untuk profil dan pratinjau saat berbagi tautan.

## Isi dan perilaku

- `src/voyage.ts` membentuk kapal, penumpang, dan lintasan menuju pulau. `src/Finale.tsx` mengatur pilihan dan kontrol, `src/race.ts` mengatur kendaraan, dan `src/speedway.ts` menggambar sirkuit.
- `src/main.tsx` memuat profil, navigasi, galeri, dan kontak. `src/content.ts` memuat proyek, keahlian, serta sertifikasi.
- `src/locations.ts` menyimpan posisi lokasi di tepi air. `src/story.ts` mengatur rute, kecepatan, dan teks setiap pemberhentian. `src/murals.ts` membuat fasad, tulisan dan layar bioskop. `src/world.ts` mengatur putaran animasi dan efek PixiJS.
- `src/school.ts` mengatur sekolah, penyeberangan, kamera dan pose survei. `src/traffic.ts` mengatur pergerakan mobil, sepeda motor dan murid. Efek lalu lintas dan pencatatan diputar dari `public/survei.mp3`. Gunakan WebGL 2 untuk adegan 3D lengkap.
- `src/scene.ts`, `src/map.ts`, `src/harbour.ts` dan `src/blocks.ts` membangun kota 3D menggunakan Three.js. `src/ocean.ts` merender langit, awan, dan pantulan laut. `src/city.ts` menggerakkan bianglala, kereta, kendaraan, warga, dan kucing di dermaga.
- `src/lodge.ts` membangun rumah, pintu berengsel, trofi dan plakat. `src/sound.ts` mengatur pemutaran efek audio lokal dari `public/door.mp3`, `public/water.mp3` dan `public/reward.mp3` melalui Web Audio.
- `src/traveller.ts` menggerakkan sendi karakter, syal, dan drone. `src/swim.ts` mengatur lintasan renang, percikan, dan tangga dermaga. `src/paper.ts` mengatur lipatan foto dengan shader GLSL.
- React, Vite, TypeScript, Tailwind CSS, PixiJS, Three.js, GSAP ScrollTrigger dan Lenis dipasang lewat npm. Font, musik, dan gambar dilayani lokal.
- `src/cinema.ts` mengatur loket, transaksi tiket, kamera studio dan kursi penonton. `src/people.ts` menganimasikan warga serta petugas bioskop. Ilustrasi proyek tanpa tangkapan layar ada di `src/posters.ts`.
- `src/stadium.ts` mengatur kamera, gerbang, kru lapangan, dan papan pengalaman. `src/machinery.ts` menggerakkan ekskavator, truk jungkit dan crane. `public/stadion.mp3` menyimpan efek suara proyek.
- `src/campus.ts` membangun kampus dan mengatur jalannya wisuda. `src/regalia.ts` membuat toga, topi dan ijazah. `src/signs.ts` menyiapkan papan kampus dan stadion. Logo Universitas Samudra berasal dari `assets/logo unsam.png`. Adegan wisuda lengkap memerlukan WebGL 2.
- `src/lab.ts`, `src/labRoom.ts` dan `src/terminal.ts` mengatur laboratorium, NPC, kamera serta tiga tab monitor. Ketikan dan klik disimpan di `public/lab.mp3`.
- `src/bedroom.ts`, `src/encounter.ts`, `src/CVQuest.tsx` dan `src/quest.css` mengatur kamar, minigame, dan pembaca CV. Jika mengganti `public/CV-M-Dhafir-Hawari.pdf`, ganti juga `public/cv-preview.png` dengan hasil render halaman pertama.
- Untuk peta 3D, kamar Dhafir, lab, stadion, Bioskop Senja, Rumah Penghargaan, dan kedua adegan renang gunakan browser dengan WebGL 2 dan akselerasi perangkat keras aktif. Tanpa WebGL 2, Canvas 2D memakai ilustrasi latar dan karakter di `src/actor.ts` serta papan informasi sederhana. Dengan preferensi pengurangan gerak, **Kerja Praktik Stadion** langsung menampilkan papan pengalaman dan **Projects** langsung menampilkan proyek pertama. Animasi saat diam dan penyelesaian renang otomatis juga dinonaktifkan.
- Latar merupakan ilustrasi imajinatif. Potret pixel art diadaptasi dari foto yang disediakan. Lihat [catatan aset](ART.md) untuk prompt gambar.

