# Ryuzy Studio Production OS

Ruang kerja produksi animasi untuk mengelola cut dan meninjau video berdasarkan versi.

## Menjalankan aplikasi

Gunakan Node.js 22 atau yang lebih baru.

```sh
npm ci
npm run dev
```

Buka `http://localhost:3000`. Jalankan `npm run lint` untuk memeriksa tipe dan `npm run build` untuk menghasilkan build statis di `dist/`.

## Alur produksi

1. Pilih proyek dan episode. Gunakan Board untuk memindahkan cut lewat drag-and-drop atau menu status pada kartu.
2. Pilih **Review video** dari kartu. Kirim versi baru, menggunakan file yang bisa diputar browser atau URL HTTPS langsung ke video. Cut akan masuk ke antrean approval.
3. Pilih frame untuk memberi catatan. Klik timecode catatan untuk kembali ke frame tersebut dan tandai catatan yang selesai.
4. Gunakan **Request changes** atau **Approve** pada versi terbaru. Keputusan akan muncul di Board. Buka versi sebelumnya melalui menu versi untuk melihat video dan catatannya.

File video disimpan di IndexedDB. Perubahan proyek, cut, keputusan review, dan catatan disimpan di browser yang sama. Versi ini belum menyediakan login, sinkronisasi antar pengguna, atau tautan review klien.
