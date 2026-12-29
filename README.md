# Ruang Resep

Aplikasi web berbagi dan mencari resep masakan untuk menemukan ide hidangan sehari-hari, melihat bahan serta langkah memasak, berdiskusi lewat komentar, dan membagikan resep kreasi sendiri dengan bantuan AI. Proyek ini dikembangkan untuk **Tugas Besar Perancangan dan Pemrograman Web** (Kelompok Rongawi).

[Repositori GitHub](https://github.com/DafferNx/tubes-web-rongawi) · [Frontend Vercel](https://tubes-web-rongawi.vercel.app/) · [Backend Render](https://tubes-web-rongawi.onrender.com/) · [Swagger UI](https://tubes-web-rongawi.onrender.com/api/docs#/)

## Anggota dan pembagian tugas

| Anggota | NIM | Branch | Fitur | Tugas lanjutan |
| --- | --- | --- | --- | --- |
| Chrisando Maramba Palinggi | 103022400010 | chrisando | Beranda, resep terbaru dan populer, menu harian. | Menyiapkan backend di Render, koneksi Neon, dan akses Swagger. |
| Rangga Luthfiendi | 103022400021 | rangga | Pencarian, filter kategori, pagination, dan saran dari bahan. | Memperbarui README dan menyusun laporan nonteknis. |
| Ahmad Fadhil | 103022400027 | fadhil | Registrasi, login, dan autentikasi JWT. | Melengkapi pengelolaan akun, rekomendasi sesuai preferensi, dan tes Jest. |
| Muhammad Rizqie Sufiawan | 103022400069 | Rizqie | Detail resep, komentar, dan tips memasak. | Menyusun laporan teknis, bukti pengujian, dan menggabungkan laporan akhir. |
| Filbert Deven Gavrila | 103022400112 | filbert | Tambah resep, kategori, dan perapian catatan dengan AI. | Menyiapkan frontend di Vercel, menguji aplikasi daring, dan merapikan repositori. |
| Zikry Thufadilah | 103022400080 | Zikry | Profil, pengelolaan resep sendiri, dan menu mingguan. | Mengaudit autentikasi, hak akses pemilik data, dan pembatasan permintaan. |

## 1. Teknologi & Arsitektur

### Frontend (`frontend/`)
- **Framework:** [Next.js 16](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Styling & Layout:** [Tailwind CSS v4](https://tailwindcss.com/) (Flexbox, CSS Grid, & Responsive Breakpoints)
- **HTTP Client:** [Axios](https://axios-http.com/) (`src/shared/lib/axiosClient.js`)
- **UI Primitives:** Radix UI Select & Embla Carousel
- **Design Pattern:** **Feature-Based Architecture** (`src/app`, `src/features`, `src/shared`)

### Backend (`backend/`)
- **Framework:** [NestJS 11](https://nestjs.com/) (TypeScript)
- **Database & ORM:** **Neon PostgreSQL** + **Prisma ORM**
- **Validasi & Error Handling:** `class-validator`, `class-transformer`, Global `ValidationPipe`, & Global `AllExceptionsFilter`
- **Dokumentasi API:** **Swagger / OpenAPI** (`/api/docs`)
- **Integrasi LLM / AI:** **Groq API** (`openai/gpt-oss-20b`, JSON Mode)
- **Testing:** **Jest** (`@nestjs/testing`)

---

## 2. Setup & Menjalankan Proyek

### Prasyarat
- **Git**, **Node.js** versi `22` atau `24`, dan **npm**
- Koneksi internet untuk database **Neon PostgreSQL** dan **Groq AI API**

### A. Clone Repository
```bash
git clone https://github.com/DafferNx/tubes-web-rongawi.git
cd tubes-web-rongawi
```

### B. Backend

Di terminal pertama, jalankan perintah berikut dari akar repositori. Contoh menggunakan PowerShell.

```powershell
cd backend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Isi [konfigurasi backend](backend/.env.example) di `backend/.env`. Gunakan dua URL dari database Neon yang sama.

```dotenv
PORT=3001
DATABASE_URL="postgresql://USER:PASSWORD@HOST-POOLER/neondb?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=require"
JWT_SECRET="<rahasia-acak>"
JWT_EXPIRES_IN="7d"
FRONTEND_URL="http://localhost:3000"
GROQ_API_KEY="<kunci-groq>"
```

Prisma memakai `DATABASE_URL` untuk aplikasi dan `DIRECT_URL` untuk migrasi. `GROQ_MODEL` bersifat opsional. Jangan simpan kredensial asli di Git.

```powershell
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

Jalankan migrasi pada database pengembangan yang dituju. Perintah ini menerapkan migrasi yang belum terpasang. Periksa [status API](http://localhost:3001/) dan [Swagger lokal](http://localhost:3001/api/docs).

### C. Frontend

Di terminal kedua, mulai dari akar repositori.

```powershell
cd frontend
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Atur `NEXT_PUBLIC_API_URL=http://localhost:3001` di `frontend/.env.local`, lalu jalankan `npm run dev`. Buka [Ruang Resep](http://localhost:3000). Untuk deployment, gunakan URL Render sebagai `NEXT_PUBLIC_API_URL` di Vercel dan origin Vercel tanpa garis miring akhir sebagai `FRONTEND_URL` di Render.

### D. Pemeriksaan lokal

- Di `backend/`, jalankan `npm test -- --runInBand` untuk Jest dan `npm run build` untuk kompilasi.
- Di `frontend/`, jalankan `npm run lint` dan `npm run build`.
- Buka [pencarian](http://localhost:3000/search), pilih kategori, lalu coba kata kunci yang ada di database. Database kosong tidak menampilkan kartu resep.

## 3. Folder proyek

| Lokasi | Isi |
| --- | --- |
| [frontend/src/app](frontend/src/app) | Halaman Next.js dan route API. |
| [frontend/src/features](frontend/src/features) | Komponen, hook, dan akses API per fitur. |
| [frontend/src/shared](frontend/src/shared) | Komponen UI dan klien HTTP bersama. |
| [backend/src/modules](backend/src/modules) | Modul auth, profile, categories, recipes, comments, dan ai. |
| [backend/src/common](backend/src/common) | Penanganan kesalahan dan utilitas bersama. |
| [backend/prisma](backend/prisma) | Skema PostgreSQL dan riwayat migrasi. |

### Lokasi Search dan Filter Resep

- [frontend/src/app/search](frontend/src/app/search) dan [frontend/src/app/api/recipes/search](frontend/src/app/api/recipes/search) memuat halaman dan route perantara Next.js.
- [frontend/src/features/search](frontend/src/features/search) berisi [components](frontend/src/features/search/components), [hooks](frontend/src/features/search/hooks), dan [api](frontend/src/features/search/api).
- [backend/src/modules/recipes](backend/src/modules/recipes) menangani `search()`, [QueryRecipesDto](backend/src/modules/recipes/dto/query-recipes.dto.ts), pagination, dan tes Jest.
- [backend/src/modules/ai](backend/src/modules/ai) menangani `suggestByIngredients()`, [SuggestIngredientsDto](backend/src/modules/ai/dto/suggest-ingredients.dto.ts), dan tes saran bahan.
- [backend/src/modules/categories](backend/src/modules/categories) menyediakan kategori untuk dropdown.

## 4. Endpoint backend

[Swagger UI](https://tubes-web-rongawi.onrender.com/api/docs#/) · [Spesifikasi OpenAPI](https://tubes-web-rongawi.onrender.com/api/docs-json)

Gunakan URL dasar `https://tubes-web-rongawi.onrender.com`. Untuk operasi bertanda JWT, kirim `Authorization: Bearer <token>` dari hasil login. Kolom JWT mengikuti penggunaan `JwtAuthGuard` di controller pada revisi `95a727d`.

| Metode | Endpoint | JWT | Keterangan |
| --- | --- | --- | --- |
| `GET` | `/` | Tidak | Cek status server. |
| `GET` | `/categories` | Tidak | Ambil kategori masakan. |
| `POST` | `/auth/register` | Tidak | Daftarkan akun dan terima token. |
| `POST` | `/auth/login` | Tidak | Masuk dan terima token. |
| `GET` | `/auth/me` | Ya | Baca akun aktif. |
| `PATCH` | `/auth/me` | Ya | Ubah nama atau email. |
| `PATCH` | `/auth/change-password` | Ya | Ganti kata sandi. |
| `DELETE` | `/auth/me` | Ya | Hapus akun dengan konfirmasi kata sandi. |
| `GET` | `/recipes` | Tidak | Ambil seluruh resep. |
| `POST` | `/recipes` | Ya | Simpan resep baru. |
| `GET` | `/recipes/latest` | Tidak | Ambil resep terbaru dengan parameter `take`. |
| `GET` | `/recipes/popular` | Tidak | Urutkan resep berdasarkan jumlah tayangan dengan parameter `take`. |
| `GET` | `/recipes/search` | Tidak | Cari judul dan filter kategori dengan `keyword`, `category`, `skip`, dan `take`. |
| `GET` | `/recipes/{id}` | Tidak | Baca detail resep dan tambah jumlah tayangan. |
| `PATCH` | `/recipes/{id}` | Tidak | Perbarui resep berdasarkan ID. |
| `DELETE` | `/recipes/{id}` | Tidak | Hapus resep berdasarkan ID. |
| `GET` | `/comments/recipe/{recipeId}` | Tidak | Ambil komentar pada resep. |
| `POST` | `/comments/recipe/{recipeId}` | Tidak | Tambahkan komentar. |
| `DELETE` | `/comments/{id}` | Tidak | Hapus komentar berdasarkan ID. |
| `GET` | `/profile` | Ya | Baca profil dan jumlah resep sendiri. |
| `GET` | `/profile/recipes` | Ya | Ambil resep sendiri dengan filter opsional `category`. |
| `PATCH` | `/profile/recipes/{id}` | Ya | Ubah resep milik akun aktif. |
| `DELETE` | `/profile/recipes/{id}` | Ya | Hapus resep milik akun aktif. |
| `POST` | `/ai/suggest-by-ingredients` | Tidak | Beri ide masakan dan cari resep yang memuat semua bahan. |
| `POST` | `/ai/parse-recipe` | Ya | Ubah catatan menjadi isian formulir resep. |
| `POST` | `/ai/daily-menu` | Tidak | Sarankan menu pagi, siang, dan malam. |
| `POST` | `/ai/meal-plan` | Ya | Susun menu mingguan dari resep pengguna. |
| `POST` | `/ai/cooking-tips` | Tidak | Beri tips memasak dan alternatif bahan. |
| `POST` | `/ai/meal-preference` | Ya | Sarankan resep sesuai preferensi pengguna. |

Contoh pencarian melalui [API Render](https://tubes-web-rongawi.onrender.com/recipes/search?keyword=ayam&category=makanan-utama&skip=0&take=6). Frontend mengirim permintaan ke `/api/recipes/search` di Next.js, yang meneruskannya ke `/recipes/search` di NestJS. Respons berisi `recipes`, `total`, `skip`, dan `take`. Antarmuka meminta enam resep per halaman. Tanpa parameter, API memakai `skip=0` dan `take=10`.

## 5. Skema Database (Neon PostgreSQL / Prisma)

Didefinisikan pada [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma):
- **`User`:** `id`, `name`, `email` (`@unique`), `password`, `createdAt`, `updatedAt`.
- **`Category`:** `id`, `slug` (`@unique`), `name` (`@unique`).
- **`Recipe`:** `id`, `title`, `description`, `ingredients` (`String[]`), `tools` (`String[]`), `steps` (`String[]`), `imageUrl`, `cookingTime`, `servings`, `difficulty`, `views`, `authorId` (relasi ke `User`), `categoryId` (relasi ke `Category`), `createdAt`, `updatedAt`.
- **`Comment`:** `id`, `text`, `userId` (relasi ke `User`), `recipeId` (relasi ke `Recipe`), `createdAt`.

---

## 6. Fitur Utama Aplikasi

| Halaman | Route | Fitur |
| :--- | :--- | :--- |
| **Beranda** | `/` | Carousel otomatis, resep terbaru, resep populer, dan *skeleton loading*. |
| **Pencarian** | `/search` | Pencarian kata kunci, filter kategori, pagination (`skip`/`take`), reset filter, riwayat pencarian, dan saran AI berdasarkan bahan. |
| **Detail Resep** | `/recipe-detail/[id]` | Informasi resep, checklist bahan dengan progress bar, langkah memasak, dan komentar. |
| **Tambah Resep** | `/add-recipe` | Terhubung langsung ke Backend NestJS + Neon (`GET /categories`, `POST /recipes`), dilengkapi **Bantu Rapikan dengan AI (Groq)** (*Human-in-the-Loop*), input Waktu Memasak/Porsi/Tingkat Kesulitan, bahan & langkah dinamis, validasi form *client-side* & DTO, serta pratinjau gambar maks. 2 MB. |
| **Login & Register** | `/login`, `/register` | Validasi input, indikator kekuatan password, serta status loading dan error. |
| **Profil** | `/profile` | Daftar resep pengguna, filter kategori, edit, dan hapus resep. |
| **Akun** | `/account` | Perubahan nama, email, kata sandi, penghapusan akun, dan rekomendasi sesuai preferensi. |
