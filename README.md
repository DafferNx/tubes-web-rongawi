# Ruang Resep

Website berbagi dan mencari resep masakan untuk menemukan ide hidangan sehari-hari, melihat bahan serta langkah memasak, berdiskusi lewat komentar, dan membagikan resep kreasi sendiri. Proyek ini dikembangkan untuk memenuhi **Tugas Besar I (UTS) Perancangan dan Pemrograman Web**.

---

## 1. Teknologi & Arsitektur (Frontend Stack)

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Styling & Layout:** [Tailwind CSS v4](https://tailwindcss.com/) (Modern CSS, Flexbox, CSS Grid, & Responsive Media Queries/Breakpoints)
- **HTTP Client:** [Axios](https://axios-http.com/) (dengan instance terpusat dan error handler)
- **UI Primitives:** Radix UI Select (dropdown kategori) & Embla Carousel (slide inspirasi resep)
- **Design Pattern:** **Feature-Based Architecture** — memisahkan kode berdasarkan kapabilitas fitur bisnis (`src/features/<nama-fitur>/`) yang masing-masing mengenkapsulasi `api/`, `components/`, `hooks/`, dan `index.js` (*Public API*), serta lapisan komponen/utilitas generik di `src/shared/`.

---

## 2. Setup Frontend (Instalasi & Menjalankan Proyek)

### Prasyarat
Siapkan **Git**, **Node.js** (minimal versi `20.9.0`), dan **npm**. Koneksi internet diperlukan untuk menginstal dependensi, memanggil API eksternal (DummyJSON), dan memuat gambar resep (Unsplash/DummyJSON).

### Langkah Instalasi
```bash
git clone https://github.com/DafferNx/tubes-web-rongawi.git
cd tubes-web-rongawi
npm ci
```
*(Catatan: Proyek ini merupakan evaluasi frontend dengan Mock/Public API sehingga tidak membutuhkan setup database lokal maupun file `.env`)*

### Menjalankan Development Server
```bash
npm run dev
```
Buka alamat yang muncul di terminal (secara bawaan di [http://localhost:3000](http://localhost:3000)).

Jika Turbopack mengalami kendala saat memproses CSS di perangkat tertentu, jalankan menggunakan Webpack:
```bash
npx next dev --webpack
```

### Build untuk Produksi & Linting
```bash
# Menjalankan pemeriksaan kualitas kode (ESLint)
npm run lint

# Membuat production build dan menjalankannya
npm run build
npm start
```
*(Jika `npm run build` terkendala Turbopack, gunakan `npx next build --webpack` lalu `npm start`)*.

---

## 3. Hierarki Folder (Feature-Based Architecture)

Struktur proyek mengikuti aturan arah dependensi satu arah (`app` → `features` → `shared`):

```text
tubes-web-rongawi/
├── public/
│   ├── mock/
│   │   └── categories.json                  # Mock JSON lokal untuk daftar kategori di form Tambah Resep
│   ├── food-login.jpg                       # Aset gambar halaman autentikasi
│   └── food-register.jpg
│
├── src/
│   ├── app/                                 # Layer Routing Next.js (Thin Pages & Internal Mock Route Handlers)
│   │   ├── add-recipe/page.jsx              # Halaman Tambah Resep (/add-recipe)
│   │   ├── login/page.jsx                   # Halaman Login (/login)
│   │   ├── register/page.jsx                # Halaman Registrasi (/register)
│   │   ├── profile/page.jsx                 # Halaman Profil Pengguna (/profile)
│   │   ├── recipe-detail/
│   │   │   ├── page.jsx                     # Halaman Detail Resep default (/recipe-detail)
│   │   │   └── [id]/page.jsx                # Halaman Detail Resep dinamis (/recipe-detail/[id])
│   │   ├── search/page.jsx                  # Halaman Pencarian Resep (/search)
│   │   ├── api/                             # Internal Next.js Mock API Route Handlers
│   │   │   ├── auth/login/route.js
│   │   │   ├── auth/register/route.js
│   │   │   └── recipes/
│   │   │       ├── route.js
│   │   │       ├── search/route.js
│   │   │       └── [id]/
│   │   │           ├── route.js
│   │   │           └── comments/route.js
│   │   ├── globals.css
│   │   ├── layout.js                        # Root layout aplikasi
│   │   └── page.js                          # Halaman Beranda (/)
│   │
│   ├── features/                            # Layer Features (Modular per Fitur Bisnis)
│   │   ├── add-recipe/                      # Modul Fitur Tambah Resep
│   │   │   ├── api/addRecipeApi.js          # Axios GET kategori & POST resep ke DummyJSON
│   │   │   ├── components/
│   │   │   │   ├── AddRecipeForm.jsx        # Komponen form utama dengan validasi & skeleton
│   │   │   │   └── DynamicInput.jsx         # Komponen input dinamis bahan & langkah
│   │   │   ├── hooks/useAddRecipe.js        # Custom hook state, validasi form, & submit
│   │   │   └── index.js                     # Public API fitur add-recipe
│   │   │
│   │   ├── home/                            # Modul Fitur Beranda
│   │   │   ├── api/homeApi.js
│   │   │   ├── components/                  # HeroSection, HomeView, RecipeSection, HomeSkeletons, dll.
│   │   │   ├── hooks/useHomeRecipes.js
│   │   │   └── index.js
│   │   │
│   │   ├── search/                          # Modul Fitur Pencarian Resep
│   │   │   ├── api/                         # externalRecipes.js, searchRecipes.js, dll.
│   │   │   ├── components/                  # RecipeSearch, CategoryDropdown, RecipeCard, RecipeCarousel
│   │   │   ├── data/                        # categories.js & recipes.json
│   │   │   ├── hooks/useRecipeSearch.js
│   │   │   └── index.js
│   │   │
│   │   ├── recipe-detail/                   # Modul Fitur Detail Resep & Komentar
│   │   │   ├── api/                         # recipeDetailApi.js & mockRecipeDetail.js
│   │   │   ├── components/                  # RecipeDetailPage, IngredientList, StepList, CommentSection
│   │   │   ├── data/                        # recipe-details.json & recipe-comments.json
│   │   │   ├── hooks/                       # useRecipeDetail.js & useComments.js
│   │   │   └── index.js
│   │   │
│   │   ├── login/                           # Modul Fitur Login (api, components, hooks, index.js)
│   │   ├── register/                        # Modul Fitur Register (api, components, hooks, index.js)
│   │   ├── profile/                         # Modul Fitur Profil
│   │   └── navbar/                          # Modul Navigasi Utama
│   │
│   └── shared/                              # Layer Shared (Komponen & Utilitas Generik Reusable)
│       ├── api/recipes.js
│       ├── lib/
│       │   ├── axiosClient.js               # Instance Axios terpusat + helper pesan error ramah pengguna
│       │   └── dateUtils.js                 # Helper pemformatan tanggal
│       └── ui/
│           ├── Button.jsx                   # Komponen tombol reusable
│           ├── ErrorAlert.jsx               # Banner peringatan error dengan tombol Coba Lagi (Retry)
│           ├── Fields.jsx                   # Komponen input form reusable
│           ├── SearchPrimitives.jsx         # Komponen UI pencarian & skeleton
│           └── StatusModal.jsx              # Modal dialog konfirmasi sukses/gagal yang accessible
```

---

## 4. Daftar Modul & Fitur Aplikasi

| Modul / Halaman | Path Route | Penjelasan Fitur Utama |
| :--- | :--- | :--- |
| **Beranda (`home`)** | `/` | Menampilkan *hero section*, *carousel* otomatis, daftar resep terbaru berdasarkan waktu publikasi, resep populer berdasarkan jumlah dilihat, serta *skeleton loading* saat data dimuat. |
| **Pencarian (`search`)** | `/search` | Pencarian resep secara *real-time* (dengan *debounce* 250ms & `AbortController`) dari API eksternal DummyJSON, filter kategori berdasarkan `mealType`, tombol reset filter, riwayat pencarian, *empty state*, dan tombol coba lagi (*retry*). |
| **Detail Resep (`recipe-detail`)** | `/recipe-detail/[id]` | Menampilkan informasi lengkap resep, *checklist* bahan masakan interaktif dengan *progress bar*, langkah memasak, serta fitur tambah komentar melalui Mock API. |
| **Tambah Resep (`add-recipe`)** | `/add-recipe` | Mengambil pilihan kategori secara dinamis via Axios `GET`, input bahan dan langkah memasak yang dapat ditambah/dihapus secara dinamis, validasi form *client-side* per kolom, pratinjau (*preview*) foto maksimal 2 MB, *skeleton loading*, serta pengiriman resep via Axios `POST` ke DummyJSON lengkap dengan modal status dan fitur *Retry*. |
| **Login & Register (`login`, `register`)** | `/login`, `/register` | Validasi input kredensial pengguna, indikator kekuatan *password* pada registrasi, serta penanganan *loading* dan *error state* autentikasi. |
| **Profil (`profile`)** | `/profile` | Menampilkan informasi profil pengguna, daftar koleksi resep pribadi, filter berdasarkan kategori, dialog edit judul/deskripsi resep, serta fitur hapus resep. |

---

## 5. Daftar Link DummyAPI (Eksternal) & Mock API (Lokal)

Aplikasi ini mengombinasikan **Public API Eksternal ([DummyJSON](https://dummyjson.com/docs/recipes))** dan **Mock API Lokal** menggunakan **Axios**:

### A. Link Public / DummyJSON API Eksternal
| Fitur Pengguna | Method | Link Endpoint DummyJSON | Fungsi |
| :--- | :---: | :--- | :--- |
| **Cari Resep (`search`)** | `GET` | `https://dummyjson.com/recipes/search?q={keyword}&limit=0` | Mengambil daftar resep dari DummyJSON berdasarkan kata kunci pencarian lalu memfilter `mealType`. |
| **Tambah Resep (`add-recipe`)** | `POST` | `https://dummyjson.com/recipes/add` | Mengirim payload JSON resep baru (`name`, `title`, `category`, `description`, `ingredients`, `instructions`, `steps`, `photoName`) ke server DummyJSON. |

### B. Link Mock API & File JSON Lokal
| Fitur Pengguna | Method | Endpoint / Path Lokal | Fungsi |
| :--- | :---: | :--- | :--- |
| **Kategori Tambah Resep** | `GET` | `/mock/categories.json` | Di-fetch menggunakan `axiosClient.get` untuk mengisi opsi dropdown kategori pada form Tambah Resep. |
| **Daftar Resep Beranda** | `GET` | `/api/recipes` | Mengambil daftar resep lokal untuk ditampilkan pada halaman Beranda. |
| **Detail Resep** | `GET` | `/api/recipes/[id]` | Mengambil detail bahan, durasi, porsi, tingkat kesulitan, dan langkah memasak resep berdasarkan `id`. |
| **Komentar Resep** | `GET`, `POST` | `/api/recipes/[id]/comments` | Mengambil dan menambahkan komentar baru pada halaman Detail Resep. |
| **Autentikasi Mock** | `POST` | `/api/auth/login` & `/api/auth/register` | Memvalidasi kredensial login demo dan simulasi pendaftaran akun baru. |

---

## 6. Struktur Data JSON Lokal

Berikut adalah skema dari 4 file JSON lokal yang digunakan sebagai sumber data Mock API di dalam proyek:

### 1. `public/mock/categories.json`
Digunakan pada fitur **Tambah Resep (`add-recipe`)** untuk memuat daftar kategori masakan:
```json
[
  { "id": "makanan-utama", "name": "Makanan Utama" },
  { "id": "sarapan", "name": "Sarapan" },
  { "id": "dessert", "name": "Dessert & Kue" },
  { "id": "minuman", "name": "Minuman Segar" },
  { "id": "camilan", "name": "Camilan" }
]
```

### 2. `src/features/search/data/recipes.json`
Digunakan oleh endpoint `/api/recipes` untuk menampilkan kartu resep di **Beranda** dan **Detail Resep**:
```json
[
  {
    "id": 1,
    "name": "Nasi Goreng",
    "category": "Makanan",
    "author": "Budi",
    "image": "photo-1512058564366-18510be2db19",
    "rating": 4.8,
    "comments": 24,
    "views": 1240,
    "datePosted": "2026-11-09T08:04:30+07:00",
    "cookingTime": "15 menit"
  }
]
```

### 3. `src/features/recipe-detail/data/recipe-details.json`
Digunakan oleh endpoint `/api/recipes/[id]` untuk menyimpan rincian bahan dan langkah memasak per ID resep:
```json
{
  "1": {
    "description": "Nasi goreng rumahan dengan bumbu sederhana, wangi bawang, dan telur orak-arik.",
    "duration": 25,
    "servings": 2,
    "difficulty": "Mudah",
    "ingredients": [
      "2 piring nasi putih dingin",
      "2 butir telur",
      "3 siung bawang putih, cincang"
    ],
    "steps": [
      "Panaskan minyak, tumis bawang putih hingga harum.",
      "Masukkan telur, orak-arik hingga setengah matang.",
      "Tambahkan nasi, aduk rata dengan api besar."
    ]
  }
}
```

### 4. `src/features/recipe-detail/data/recipe-comments.json`
Digunakan oleh endpoint `/api/recipes/[id]/comments` untuk menyimpan daftar komentar awal per ID resep:
```json
{
  "1": [
    {
      "id": "seed-1-0",
      "user": "Siti",
      "text": "Enak banget, mudah dibuat!",
      "createdAt": "2026-11-01T08:00:00.000Z"
    }
  ]
}
```

---

## 7. Panduan Mencoba Aplikasi & Akun Demo

1. **Pencarian (`/search`):** Ketik kata kunci berbahasa Inggris seperti `pizza`, `chicken`, atau `salad` (karena mengambil data langsung dari DummyJSON), atau gunakan dropdown kategori dan tombol **Reset filter**.
2. **Detail Resep (`/recipe-detail/1`):** Centang daftar bahan masakan untuk melihat perubahan *progress bar*, dan kirimkan komentar baru di kolom komentar.
3. **Tambah Resep (`/add-recipe`):** Isi judul, pilih kategori yang di-fetch dari `/mock/categories.json`, tambahkan beberapa baris bahan dan langkah memasak, unggah foto makanan (maks. 2 MB) untuk melihat pratinjau, lalu klik **Simpan Resep** untuk mengirim request `POST` ke `https://dummyjson.com/recipes/add`.
4. **Login (`/login`):** Gunakan akun demo berikut untuk menguji autentikasi:
   ```text
   Email    : user@gmail.com
   Password : user123
   ```
