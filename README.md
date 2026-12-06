# Ryuzy Studio Production OS

Ruang kerja produksi animasi untuk mengelola cut dan meninjau video berdasarkan versi.

## Coba di browser sendiri

Gunakan Node.js 22.13 atau lebih baru.

```sh
npm ci
npm run dev
```

Buka `http://localhost:3000`. Dalam mode ini, file video tersimpan di IndexedDB, sementara perubahan workspace tersimpan di browser yang sama.

## Jalankan untuk tim dan klien

1. Salin `.env.example` menjadi `.env`. Isi `RYUZY_TEAM_KEY` dengan hasil `openssl rand -hex 32` dan bagikan key tersebut hanya ke anggota studio. Semua pengguna dengan key memiliki akses edit workspace.
2. Jalankan `npm run build` lalu `npm start`.
3. Jalankan satu instans Node di belakang alamat HTTPS yang bisa dibuka tim dan klien. Arahkan `RYUZY_DATA_DIR` ke volume persisten dan cadangkan direktori itu. SQLite menyimpan workspace dan tautan. Subdirektori `media` menyimpan file video.
4. Masuk dengan key studio. Gunakan `RYUZY_INSECURE_COOKIE=1` hanya saat menguji lewat HTTP di komputer sendiri.

Mode tim dimulai dengan workspace contoh yang terpisah dari data lokal browser. Data lokal yang lama masih bisa dibuka di mode browser sendiri. Impor otomatis belum tersedia.

## Alur produksi

1. Pilih proyek dan episode. Gunakan Board untuk memindahkan cut lewat drag-and-drop atau menu status pada kartu.
2. Dari kartu, pilih **Review video**. Kirim file video yang bisa diputar browser atau URL HTTPS langsung ke video. Batas unggahan mode tim adalah 100 MB per file. Cut akan masuk ke antrean approval.
3. Tambahkan catatan pada frame. Klik timecode untuk kembali ke frame tersebut dan tandai catatan yang selesai. Versi sebelumnya tetap bisa dibuka lewat menu versi.
4. Di mode tim, pilih **Create client link** setelah versi tersinkron. Klien bisa memutar versi itu, menambah catatan, dan memilih **Request changes** atau **Approve version** untuk versi terbaru. Catatan dan keputusan klien muncul di workspace tim.
5. Tautan klien berlaku tujuh hari dan bisa dicabut dari panel review. Untuk video yang ditautkan dari layanan lain, akses ke berkas sumber tetap diatur oleh layanan tersebut. Tautan versi lama tetap terbuka untuk catatan sampai kedaluwarsa atau dicabut.

Workspace diperbarui otomatis selama tab terbuka. Jika dua pengguna mengubah item yang sama sebelum sinkronisasi, browser menampilkan konflik dan menahan perubahan lokal. Tombol **Use team versions for conflicts** memuat versi tim untuk item yang konflik sambil mempertahankan perubahan lokal pada item lain.

Jalankan `npm run lint` untuk memeriksa tipe dan `npm run build` untuk membangun frontend dan server.
