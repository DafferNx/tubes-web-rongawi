# Ruang Resep

Aplikasi web berbagi dan mencari resep masakan untuk menemukan ide hidangan sehari-hari, melihat bahan serta langkah memasak, berdiskusi lewat komentar, dan membagikan resep kreasi sendiri dengan bantuan AI. Proyek ini dikembangkan untuk **Tugas Besar Perancangan dan Pemrograman Web** (Kelompok Rongawi).

---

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
- **Integrasi LLM / AI:** **Groq API** (`llama-3.1-8b-instant`, JSON Mode)
- **Testing:** **Jest** (`@nestjs/testing`)

---

## 2. Setup & Menjalankan Proyek

### Prasyarat
- **Git**, **Node.js** minimal versi `20.9.0`, dan **npm**
- Koneksi internet untuk database **Neon PostgreSQL** dan **Groq AI API**

### A. Clone Repository
```bash
git clone https://github.com/DafferNx/tubes-web-rongawi.git
cd tubes-web-rongawi
```

### B. Setup & Jalankan Backend (`backend/`)
1. Salin `backend/.env.example` menjadi `backend/.env`, lalu isi kredensialnya:
   ```env
   PORT=3001
   DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=require"
   JWT_SECRET="secret_key_jwt_kelompok"
   JWT_EXPIRES_IN="7d"
   FRONTEND_URL="http://localhost:3000"
   GROQ_API_KEY="gsk_xxxxxxxxxxxx"
   ```
2. Install dependensi, generate Prisma Client, dan jalankan server:
   ```bash
   cd backend
   npm install
   npx prisma generate
   npx prisma migrate dev --name init   # hanya perlu saat migrasi awal/ubah schema
   npm run test                         # menjalankan unit test Jest
   npm run start:dev
   ```
   - **Backend API:** `http://localhost:3001`
   - **Swagger Docs:** `http://localhost:3001/api/docs`

### C. Setup & Jalankan Frontend (`frontend/`)
1. Salin `frontend/.env.example` menjadi `frontend/.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```
2. Install dependensi dan jalankan development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   - **Frontend App:** `http://localhost:3000`
   - *(Jika Turbopack bermasalah saat memproses CSS, jalankan dengan `npx next dev --webpack`.)*

---

## 3. Hierarki Folder Repo

```text
tubes-web-rongawi/
├── .gitignore
├── README.md
│
├── frontend/                                # Aplikasi Frontend (Next.js App Router)
│   ├── .env.example
│   ├── public/
│   │   └── mock/categories.json
│   └── src/
│       ├── app/                             # Layer Routing (/, /search, /add-recipe, /recipe-detail, /login, /register, /profile)
│       ├── features/                        # Modul Fitur (add-recipe, home, search, recipe-detail, login, register, profile, navbar)
│       └── shared/                          # Komponen UI & Utilitas Bersama (axiosClient, StatusModal, ErrorAlert, Button, dll.)
│
└── backend/                                 # Aplikasi Backend (NestJS + Prisma + Neon)
    ├── .env.example
    ├── prisma/
    │   ├── schema.prisma                    # Skema tabel PostgreSQL (User, Category, Recipe, Comment)
    │   └── migrations/                      # Riwayat migrasi SQL Prisma
    └── src/
        ├── main.ts                          # Bootstrap (CORS, ValidationPipe, AllExceptionsFilter, Swagger)
        ├── app.module.ts                    # Root Module
        ├── app.controller.ts                # Health check (GET /)
        ├── prisma/                          # Global PrismaModule & PrismaService
        ├── common/
        │   ├── filters/http-exception.filter.ts
        │   ├── guards/                      # JWT Auth Guard
        │   └── decorators/                  # Custom Decorators
        └── modules/
            ├── categories/                  # GET /categories (auto-seed 5 kategori) + Jest test
            ├── recipes/                     # CRUD /recipes & GET /recipes/search + DTO + Jest test
            ├── ai/                          # POST /ai/parse-recipe (Groq AI) + DTO + Jest test
            ├── auth/                        # Autentikasi Login & Register (JWT)
            ├── comments/                    # Komentar Detail Resep
            └── profile/                     # Profil Pengguna & Koleksi Resep
```

---

## 4. Daftar Endpoint API Backend

Dokumentasi interaktif tersedia di **`http://localhost:3001/api/docs`** (Swagger UI).

| Modul | Method | Endpoint | Deskripsi |
| :--- | :---: | :--- | :--- |
| **Health** | `GET` | `/` | Cek status server backend. |
| **Categories** | `GET` | `/categories` | Mengambil semua kategori masakan dari Neon (otomatis *seed* 5 kategori awal jika kosong). |
| **Recipes** | `POST` | `/recipes` | Menyimpan resep baru ke Neon PostgreSQL (`201 Created`) dengan validasi DTO (`title`, `description`, `category`, `cookingTime`, `servings`, `difficulty`, `ingredients[]`, `steps[]`, `imageUrl`). |
| **Recipes** | `GET` | `/recipes` | Mengambil semua daftar resep terbaru. |
| **Recipes** | `GET` | `/recipes/search` | Mencari & memfilter resep berdasarkan `keyword`, `category`, serta pagination `skip` & `take`. |
| **Recipes** | `GET` | `/recipes/:id` | Mengambil detail satu resep beserta komentar. |
| **Recipes** | `PATCH` | `/recipes/:id` | Memperbarui data resep berdasarkan ID. |
| **Recipes** | `DELETE` | `/recipes/:id` | Menghapus resep berdasarkan ID. |
| **AI (Groq)** | `POST` | `/ai/parse-recipe` | Merapikan catatan resep mentah menggunakan **Groq AI** (`llama-3.1-8b-instant`) menjadi JSON terstruktur untuk autofill form Tambah Resep (*Human-in-the-Loop*). |

---

## 5. Skema Database (Neon PostgreSQL / Prisma)

Didefinisikan pada [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma):
- **`User`:** `id`, `name`, `email` (`@unique`), `password`, `createdAt`, `updatedAt`.
- **`Category`:** `id`, `slug` (`@unique`), `name` (`@unique`).
- **`Recipe`:** `id`, `title`, `description`, `ingredients` (`String[]`), `steps` (`String[]`), `imageUrl`, `cookingTime`, `servings`, `difficulty`, `views`, `authorId` (relasi ke `User`), `categoryId` (relasi ke `Category`), `createdAt`, `updatedAt`.
- **`Comment`:** `id`, `text`, `userId` (relasi ke `User`), `recipeId` (relasi ke `Recipe`), `createdAt`.

---

## 6. Fitur Utama Aplikasi

| Halaman | Route | Fitur |
| :--- | :--- | :--- |
| **Beranda** | `/` | Carousel otomatis, resep terbaru, resep populer, dan *skeleton loading*. |
| **Pencarian** | `/search` | Pencarian kata kunci, filter kategori, pagination (`skip`/`take`), reset filter, riwayat pencarian, dan tombol coba lagi. |
| **Detail Resep** | `/recipe-detail/[id]` | Informasi resep, checklist bahan dengan progress bar, langkah memasak, dan komentar. |
| **Tambah Resep** | `/add-recipe` | Terhubung langsung ke Backend NestJS + Neon (`GET /categories`, `POST /recipes`), dilengkapi **Bantu Rapikan dengan AI (Groq)** (*Human-in-the-Loop*), input Waktu Memasak/Porsi/Tingkat Kesulitan, bahan & langkah dinamis, validasi form *client-side* & DTO, serta pratinjau gambar maks. 2 MB. |
| **Login & Register** | `/login`, `/register` | Validasi input, indikator kekuatan password, serta status loading dan error. |
| **Profil** | `/profile` | Daftar resep pengguna, filter kategori, edit, dan hapus resep. |
