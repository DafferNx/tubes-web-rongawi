# Ruang Resep

Website resep untuk mencari ide masakan, melihat bahan dan langkah memasak, serta mencoba membagikan resep sendiri. Dibuat untuk proyek mata kuliah Pengembangan Aplikasi Website.

## Teknologi

- Next.js dan React
- Tailwind CSS untuk tampilan responsif
- Axios untuk request API
- Radix UI untuk dropdown kategori
- Embla Carousel untuk slide resep

## Instalasi

Siapkan Git, Node.js minimal versi 20.9.0, dan npm. Koneksi internet diperlukan untuk instalasi, API eksternal, dan gambar resep.

```bash
git clone https://github.com/DafferNx/tubes-web-rongawi.git
cd tubes-web-rongawi
npm ci
```

Proyek saat ini belum memakai database dan tidak membutuhkan file `.env` untuk dijalankan.

## Menjalankan proyek

```bash
npm run dev
```

Buka alamat yang muncul di terminal. Pada konfigurasi repository, alamat bawaan adalah [http://localhost:3000](http://localhost:3000). Jika port diubah pada komputer masing-masing, gunakan alamat yang ditampilkan terminal.

Jika Turbopack bermasalah saat memproses CSS, jalankan dengan Webpack:

```bash
npx next dev --webpack
```

Untuk menjalankan hasil build:

```bash
npm run build
npm start
```

Jika build Turbopack mengalami masalah yang sama, gunakan `npx next build --webpack`, lalu `npm start`.

Pemeriksaan kode tersedia melalui `npm run lint`.

## Fitur

| Halaman | Fitur yang tersedia |
| --- | --- |
| Beranda | Carousel otomatis, resep terbaru berdasarkan tanggal, resep populer berdasarkan jumlah dilihat, dan skeleton saat data dimuat. |
| Pencarian | Pencarian kata kunci dari API eksternal, filter kategori, reset filter, riwayat lima pencarian selama halaman terbuka, serta pesan hasil kosong dan tombol coba lagi. |
| Detail resep | Informasi resep, checklist bahan dengan progress bar, langkah memasak, dan komentar melalui API internal. |
| Tambah resep | Input bahan dan langkah yang bisa ditambah, validasi form, preview gambar maksimal 2 MB, serta simulasi pengiriman resep ke API. |
| Login dan register | Validasi input, indikator kekuatan password pada register, serta status loading dan error. |
| Profil | Daftar resep contoh, filter kategori, edit nama dan deskripsi, serta hapus resep pada tampilan. |

Di halaman pencarian, kolom pencarian tetap terlihat saat halaman di-scroll. Hasil diperbarui setelah jeda mengetik 250 milidetik. Kata kunci dan kategori bisa digunakan bersamaan, sedangkan carousel menyediakan tombol untuk mencari resep yang sedang ditampilkan.

## Mencoba aplikasi

1. Buka `/search`, lalu cari `pizza` atau `chicken`. Nama resep dari API pencarian menggunakan bahasa Inggris.
2. Pilih kategori untuk mempersempit hasil. Gunakan **Reset filter** untuk menampilkan semua resep lagi.
3. Buka `/recipe-detail/1` untuk mencoba checklist bahan dan komentar pada resep lokal.
4. Buka `/add-recipe` untuk mencoba form tambah resep.

Akun demo untuk halaman `/login`:

```text
Email: user@gmail.com
Password: user123
```

## Sumber data dan batasan

- **Pencarian:** Axios mengambil data langsung dari `https://dummyjson.com/recipes/search`. Filter kategori menggunakan `mealType` dari respons API. Endpoint internal `/api/recipes/search` juga tersedia untuk meneruskan pencarian ke sumber yang sama.
- **Beranda dan detail:** masih memakai data JSON lokal melalui route API Next.js. Kartu hasil pencarian eksternal belum dihubungkan ke halaman detail lokal karena sumber datanya berbeda.
- **Tambah resep:** mengirim POST ke `https://jsonplaceholder.typicode.com/posts`. Pengiriman ini berupa simulasi dan tidak menambahkan resep secara permanen ke daftar pencarian atau profil. Gambar hanya dipreview; data yang dikirim berisi nama file.
- **Login dan register:** menggunakan API mock. Register belum menambahkan akun ke daftar pengguna login dan belum tersedia autentikasi untuk produksi.
- **Profil:** menggunakan data contoh di halaman. Perubahan edit dan hapus akan kembali seperti semula setelah halaman dimuat ulang.
- **Komentar:** tersimpan sementara di memori server dan akan direset ketika server dimulai ulang.

## Struktur folder

```text
src/
  app/         Halaman dan route API Next.js
  features/    Komponen, hook, dan API untuk setiap fitur
  shared/      Komponen UI dan fungsi yang dipakai bersama
public/
  mock/        Data kategori untuk form tambah resep
```
