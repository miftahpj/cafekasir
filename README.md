# ☕ Café POS — Panduan Lengkap Setup & Penggunaan

> **Stack:** Nuxt 3 · Drizzle ORM · Neon Database (PostgreSQL) · Tailwind CSS v4

---

## Daftar Isi

1. [Prasyarat](#1-prasyarat)
2. [Setup Neon Database](#2-setup-neon-database)
3. [Konfigurasi Project](#3-konfigurasi-project)
4. [Instalasi & Migrasi](#4-instalasi--migrasi-database)
5. [Menjalankan Aplikasi](#5-menjalankan-aplikasi)
6. [Panduan Penggunaan](#6-panduan-penggunaan)
7. [Struktur Project](#7-struktur-project)
8. [Deployment ke Vercel](#8-deployment-ke-vercel)
9. [Troubleshooting](#9-troubleshooting)
10. [Akun Default](#10-akun-default)

---

## 1. Prasyarat

Pastikan komputer Anda sudah terinstal:

| Tool | Versi Minimum | Cek Versi |
|------|--------------|-----------|
| **Node.js** | v18.0+ | `node --version` |
| **npm** | v9.0+ | `npm --version` |

> **Download Node.js:** https://nodejs.org (pilih versi LTS)

---

## 2. Setup Neon Database

Neon adalah layanan PostgreSQL serverless **gratis** untuk project kecil-menengah.

### Langkah-langkah:

**a. Buat akun Neon**
   - Buka https://console.neon.tech
   - Sign up gratis menggunakan akun GitHub atau email

**b. Buat Project baru**
   - Klik **"New Project"**
   - Isi nama project: `cafe-pos`
   - Pilih region terdekat: **Asia Pacific (Singapore)**
   - Klik **"Create Project"**

**c. Salin Connection String**
   - Setelah project dibuat, Anda akan melihat halaman **"Connection Details"**
   - Pilih tab **"Connection string"**
   - Pastikan format yang dipilih adalah **"Pooled connection"** (lebih stabil)
   - Salin string yang berbentuk seperti ini:
   ```
   postgresql://username:password@ep-xxxxx-xxxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
   - **Simpan string ini** — akan digunakan di langkah berikutnya

---

## 3. Konfigurasi Project

### a. Salin file environment

```bash
# Di folder cafe-pos, jalankan:
cp .env.example .env
```

### b. Edit file `.env`

Buka file `.env` dengan text editor (VS Code, Notepad++, dll):

```env
# Ganti dengan connection string dari Neon Dashboard Anda
DATABASE_URL="postgresql://user:password@ep-xxxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"

# Ganti dengan string acak yang panjang (minimal 32 karakter)
# Gunakan generator: https://randomkeygen.com
JWT_SECRET="masukkan-string-acak-yang-sangat-panjang-dan-aman-disini"
```

> ⚠️ **PENTING:** Jangan pernah share file `.env` ke orang lain atau upload ke GitHub!

### c. Generate JWT Secret yang aman (opsional tapi disarankan)

Jalankan perintah ini di terminal untuk generate secret yang kuat:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Salin outputnya ke `JWT_SECRET` di file `.env`.

---

## 4. Instalasi & Migrasi Database

### a. Install semua dependencies

```bash
npm install
```

> Proses ini membutuhkan koneksi internet dan mungkin memakan waktu 1-3 menit.

### b. Push skema database ke Neon

```bash
npm run db:push
```

Perintah ini akan:
- Membuat tabel `users`, `menus`, `transactions`, `transaction_details` di Neon
- Mendefinisikan semua relasi antar tabel

Output sukses:
```
✓ Changes applied
```

### c. Isi data awal (seed)

```bash
npm run db:seed
```

Perintah ini akan membuat:
- **2 akun user** (admin & kasir)
- **12 item menu** (makanan & minuman)

Output sukses:
```
🌱  Memulai proses seeding...

   ✅  User "admin" (admin) berhasil dibuat.
   ✅  User "kasir" (cashier) berhasil dibuat.
   ✅  Menu "Americano" (drink) — Rp 22.000
   ... dst

🎉  Seeding selesai!
```

---

## 5. Menjalankan Aplikasi

### Mode Development

```bash
npm run dev
```

Buka browser dan akses: **http://localhost:3000**

### Mode Production (Build)

```bash
npm run build
npm run preview
```

---

## 6. Panduan Penggunaan

### 🔐 Login

1. Buka http://localhost:3000
2. Anda akan otomatis diarahkan ke halaman `/login`
3. Gunakan salah satu akun berikut:

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Kasir | `kasir` | `kasir123` |

---

### 🛒 Proses Transaksi (Halaman Kasir Utama)

**Layout halaman:**
- **Kiri:** Daftar menu (grid kartu)
- **Kanan:** Keranjang belanja (sidebar hitam)

**Langkah-langkah checkout:**

1. **Filter menu** menggunakan tab kategori (Semua / Makanan / Minuman) atau gunakan kotak pencarian
2. **Klik kartu menu** untuk menambahkan item ke keranjang
   - Angka kecil di pojok kanan atas kartu menunjukkan jumlah item di keranjang
3. **Atur jumlah** di sidebar kanan:
   - Tombol **`−`** untuk mengurangi qty
   - Tombol **`+`** untuk menambah qty
   - Hover item → klik **`✕`** untuk menghapus item dari keranjang
4. **Isi nama pembeli** di kolom input atas sidebar
5. Klik tombol **"Bayar & Cetak"**
6. Modal struk akan muncul otomatis

---

### 🖨️ Cetak Struk

Setelah checkout berhasil, modal struk muncul dengan:
- Nomor antrian (3 digit, auto-increment harian)
- Nama pembeli, tanggal, waktu
- Daftar item + qty + harga satuan
- Total pembayaran

**Cara cetak:**
1. Klik tombol **"Cetak Struk"** di modal
2. Dialog print browser akan muncul
3. Pilih printer thermal Anda
4. **Atur ukuran kertas:** Pilih custom → `58mm` atau `80mm` sesuai printer Anda
5. Klik **Print/Cetak**

> **Tips:** Untuk printer thermal 80mm, ubah `size: 58mm auto` menjadi `size: 80mm auto` di file `assets/css/main.css` pada bagian `@media print { @page { ... } }`

---

### 📋 Riwayat Transaksi

1. Klik **"Riwayat"** di navbar atas
2. Semua transaksi ditampilkan dari terbaru ke terlama
3. Klik kartu transaksi untuk melihat **detail item** yang dibeli

---

### 🔢 Sistem Nomor Antrian

Sistem antrian bekerja otomatis:
- Setiap hari **dimulai dari nomor 001**
- Auto-increment untuk setiap transaksi baru di hari yang sama
- Saat tengah malam (hari berganti), nomor kembali ke **001**
- Tidak ada aksi manual yang diperlukan

---

## 7. Struktur Project

```
cafe-pos/
│
├── 📁 assets/css/
│   └── main.css              ← Global CSS + Tailwind + Print styles
│
├── 📁 components/
│   ├── ReceiptContent.vue    ← Layout isi struk thermal
│   └── ReceiptModal.vue      ← Modal popup struk + tombol print
│
├── 📁 composables/
│   ├── useCart.ts            ← State management keranjang belanja
│   └── useFormatters.ts      ← Helper format rupiah, tanggal, dll
│
├── 📁 middleware/
│   └── auth.ts               ← Client-side route guard (redirect ke /login)
│
├── 📁 pages/
│   ├── index.vue             ← Halaman kasir utama (POS)
│   ├── login.vue             ← Halaman login
│   └── history.vue           ← Halaman riwayat transaksi
│
├── 📁 server/
│   ├── 📁 api/
│   │   ├── auth/
│   │   │   ├── login.post.ts   ← POST /api/auth/login
│   │   │   ├── logout.post.ts  ← POST /api/auth/logout
│   │   │   └── me.get.ts       ← GET  /api/auth/me
│   │   ├── menus/
│   │   │   └── index.get.ts    ← GET  /api/menus
│   │   └── transactions/
│   │       ├── index.get.ts    ← GET  /api/transactions
│   │       └── index.post.ts   ← POST /api/transactions
│   │
│   ├── 📁 db/
│   │   ├── index.ts          ← Database client singleton
│   │   ├── schema.ts         ← Drizzle schema (tabel & relasi)
│   │   └── seed.ts           ← Script pengisian data awal
│   │
│   └── 📁 middleware/
│       └── authGuard.ts      ← Server-side API protection
│
├── app.vue                   ← Root component
├── nuxt.config.ts            ← Konfigurasi Nuxt
├── drizzle.config.ts         ← Konfigurasi Drizzle ORM
├── .env.example              ← Template environment variables
└── package.json
```

---

## 8. Deployment ke Vercel

### a. Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit: Café POS"
git remote add origin https://github.com/username/cafe-pos.git
git push -u origin main
```

### b. Import di Vercel

1. Buka https://vercel.com dan login
2. Klik **"Add New Project"**
3. Import repository GitHub Anda
4. Vercel akan mendeteksi Nuxt 3 secara otomatis

### c. Set Environment Variables di Vercel

Di halaman konfigurasi Vercel, tambahkan:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | Connection string Neon Anda |
| `JWT_SECRET` | String secret yang sama dengan `.env` |

5. Klik **Deploy**

> **Catatan:** Gunakan **Pooled connection string** dari Neon untuk production (lebih stabil untuk serverless).

---

## 9. Troubleshooting

### ❌ Error: "DATABASE_URL tidak ditemukan"

**Solusi:**
- Pastikan file `.env` ada di root folder (bukan `.env.example`)
- Pastikan variable name persis `DATABASE_URL` (huruf kapital semua)
- Restart dev server setelah mengubah `.env`: `Ctrl+C` lalu `npm run dev`

---

### ❌ Error saat `npm run db:push`: "SSL required"

**Solusi:**
- Pastikan connection string diakhiri dengan `?sslmode=require`
- Contoh: `postgresql://user:pass@host/db?sslmode=require`

---

### ❌ Error: "Cannot find module" setelah install

**Solusi:**

```bash
rm -rf node_modules .nuxt
npm install
```

---

### ❌ Halaman tidak mau redirect ke /login

**Solusi:**
- Buka DevTools browser → Application → Cookies
- Hapus cookie `auth_token` jika ada
- Refresh halaman

---

### ❌ Struk tidak rapi saat dicetak

**Solusi:**
- Di dialog print browser, pastikan:
  - **Margins:** None / Minimal
  - **Scale:** 100%
  - **Headers and footers:** Dimatikan (uncheck)
  - **Background graphics:** Diaktifkan
- Sesuaikan ukuran kertas di `assets/css/main.css`:
  ```css
  @page { size: 80mm auto; } /* ganti 58mm → 80mm untuk printer 80mm */
  ```

---

### ❌ Nomor antrian tidak reset ke 1

**Penyebab:** Mungkin timezone server berbeda dengan lokal.

**Solusi:** Di `server/api/transactions/index.post.ts`, tanggal `today` sudah menggunakan offset UTC+7. Jika server Anda di timezone lain, sesuaikan angka `7` dengan offset timezone Anda.

---

## 10. Akun Default

Setelah menjalankan `npm run db:seed`:

| Role | Username | Password | Akses |
|------|----------|----------|-------|
| **Admin** | `admin` | `admin123` | Semua fitur |
| **Kasir** | `kasir` | `kasir123` | Kasir & history |

> ⚠️ **PENTING:** Ganti password default sebelum digunakan di environment production!

---

## Menambah Menu Baru

Saat ini penambahan menu dilakukan langsung via database. Anda bisa menggunakan **Drizzle Studio**:

```bash
npm run db:studio
```

Buka http://local.drizzle.studio → Tabel `menus` → Tambah baris baru.

---

*Dibuat dengan ❤️ menggunakan Nuxt 3 + Drizzle ORM + Neon Database + Tailwind CSS*
