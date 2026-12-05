# SIAKAD SMK AS-SAABIQ Singaparna

Aplikasi **Sistem Informasi Akademik (SIAKAD)** fullstack untuk **SMK AS-SAABIQ Singaparna**. Aplikasi ini menghubungkan React + Vite + Tailwind CSS di sisi frontend dengan Node.js + Express + MySQL (`mysql2`) di sisi backend, menggunakan database XAMPP `db_siakad_assaabiq`.

Identitas visual mengikuti logo sekolah: **kuning emas** (`#FACC15` / `#EAB308`), **hitam/charcoal** (`#18181B`), dan aksen krem/putih.

---

## 1. Fitur Utama

### Operator (Administrator)
- Dashboard ringkasan: total siswa, guru, kelas, mata pelajaran, dan jadwal.
- CRUD akun pengguna (`users`) + reset password + aktivasi/nonaktivasi akun.
- CRUD data guru beserta pembuatan akun login guru dalam satu transaksi.
- CRUD mata pelajaran dan kelas (termasuk penugasan wali kelas).
- CRUD data siswa beserta akun login siswa (username default = NIS).
- CRUD jadwal pelajaran dengan validasi bentrok kelas/guru dan validasi jam.

### Guru
- Dashboard profil, status wali kelas, jadwal hari ini, dan statistik mengajar.
- Jadwal mengajar mingguan sesuai akun guru yang login.
- Input/edit nilai tugas, UTS, dan UAS per kelas & mata pelajaran yang diampu.
- Pratinjau nilai akhir otomatis: **30% Tugas + 30% UTS + 40% UAS**.
- Predikat otomatis: **A ≥ 85, B ≥ 75, C ≥ 65, D < 65**.

### Siswa
- Dashboard biodata, kelas, wali kelas, jadwal hari ini, dan rata-rata nilai.
- Jadwal pelajaran kelas mingguan.
- Transkrip nilai per semester/tahun ajaran.
- **Cetak transkrip A4** dengan kop surat, logo sekolah, biodata, tabel nilai, dan kolom tanda tangan wali kelas/kepala sekolah.

### Penanganan Error SQL
Semua error constraint MySQL/MariaDB diterjemahkan menjadi pesan bahasa Indonesia yang jelas:
- `ER_DUP_ENTRY` (1062): NUPTK/NISN/username duplikat, jadwal bentrok, wali kelas ganda, mapel ganda, nilai ganda.
- `ER_ROW_IS_REFERENCED_2` (1451): data tidak dapat dihapus karena masih dipakai pada kelas/jadwal/nilai.
- `ER_NO_REFERENCED_ROW_2` (1452): referensi data tidak ditemukan.
- Pelanggaran check constraint nilai 0–100, format tanggal/jam salah, dan koneksi database terputus.

---

## 2. Struktur Folder

```text
SIAKAD SMK AS-SAABIQ/
├── backend/
│   ├── src/
│   │   ├── config/db.js              # Pool mysql2 ke db_siakad_assaabiq
│   │   ├── middleware/               # auth JWT, RBAC, error handler
│   │   ├── controllers/              # auth, operator, guru, siswa
│   │   ├── routes/                   # endpoint REST API
│   │   ├── utils/                    # validasi & penerjemah error SQL
│   │   ├── scripts/checkDb.js
│   │   └── app.js                    # Entry point Express (port 5000)
│   ├── .env                          # Konfigurasi lokal
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/logo-assaabiq.jpg      # Logo sekolah
│   ├── src/
│   │   ├── api/axiosInstance.js
│   │   ├── context/                  # Auth & Toast
│   │   ├── components/               # Sidebar, Navbar, UI, TranskripPrint
│   │   ├── pages/
│   │   │   ├── operator/
│   │   │   ├── guru/
│   │   │   └── siswa/
│   │   ├── utils/format.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── db_siakad_assaabiq.sql
├── package.json                      # Script root (install all, dev, build)
├── setup.bat                         # Setup otomatis Windows
├── import-db.bat                     # Import database ke XAMPP
├── start-dev.bat                     # Jalankan backend + frontend
└── README.md
```

---

## 3. Prasyarat

| Kebutuhan | Versi / Keterangan |
| --- | --- |
| Node.js | v18 atau lebih baru (disarankan v20+) |
| npm | Mengikuti instalasi Node.js |
| XAMPP | MySQL/MariaDB berjalan, phpMyAdmin tersedia |
| Browser | Chrome/Edge/Firefox versi terbaru |

Database menggunakan konfigurasi default XAMPP:
- Host: `127.0.0.1`
- Port: `3306`
- User: `root`
- Password: *(kosong)*
- Nama database: `db_siakad_assaabiq`

---

## 4. Cara Menjalankan (Windows — Cara Cepat)

### Langkah 1 — Jalankan MySQL XAMPP
Buka **XAMPP Control Panel**, klik **Start** pada modul **MySQL**. Apache tidak wajib, tetapi boleh dijalankan jika ingin memakai phpMyAdmin.

### Langkah 2 — Impor database
Pilih salah satu cara:

**Cara A — Script otomatis (Windows):**
```bat
import-db.bat
```
Script akan membuat database `db_siakad_assaabiq` lalu mengimpor `db_siakad_assaabiq.sql`.

**Cara B — phpMyAdmin:**
1. Buka `http://localhost/phpmyadmin`.
2. Klik **New / Baru**, buat database `db_siakad_assaabiq` dengan collation `utf8mb4_general_ci`.
3. Pilih database tersebut → tab **Import** → pilih file `db_siakad_assaabiq.sql` → **Go/Kirim**.

> Catatan: file SQL tidak memiliki perintah `CREATE DATABASE`, jadi database harus dibuat terlebih dahulu.

### Langkah 3 — Pasang dependensi
Buka terminal (PowerShell / Command Prompt) di folder proyek:
```bash
npm install
```
Perintah ini akan otomatis memasang dependensi root sekaligus `backend/` dan `frontend/` melalui `postinstall`.

Jika ingin memasang terpisah:
```bash
npm run install:all
```

### Langkah 4 — Jalankan aplikasi
```bash
npm run dev
```
Atau klik dua kali `start-dev.bat`.

- Frontend: **http://localhost:5173**
- Backend API: **http://localhost:5000**

### Langkah 5 — Login
Gunakan akun demo berikut (semua password: **`password`**):

| Peran | Username | Password |
| --- | --- | --- |
| Operator | `admin_siakad` | `password` |
| Guru | `guru_ahmad` | `password` |
| Guru | `guru_dedi` | `password` |
| Siswa | `24251001` | `password` |
| Siswa | `24251002` | `password` |

> Hash password seed menggunakan format PHP `$2y$` dan sudah ditangani oleh backend (`bcryptjs`, normalisasi ke `$2a$`).

---

## 5. Cara Menjalankan (Manual / Lintas Platform)

### Backend
```bash
cd backend
npm install
npm run dev
```
Server berjalan di `http://localhost:5000`. Endpoint health: `http://localhost:5000/api/health`.

### Frontend
Buka terminal kedua:
```bash
cd frontend
npm install
npm run dev
```
Vite berjalan di `http://localhost:5173` dan mem-proxy `/api` ke backend `http://localhost:5000` (lihat `vite.config.js`).

### Pemeriksaan database
```bash
npm run check-db
```
Perintah ini menampilkan status koneksi dan daftar tabel.

---

## 6. Konfigurasi Environment

File `backend/.env` (sudah disediakan):

```env
PORT=5000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=db_siakad_assaabiq

JWT_SECRET=siakad_assaabiq_super_secret_key_2026
JWT_EXPIRES_IN=8h

CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

Jika password MySQL XAMPP Anda tidak kosong, sesuaikan `DB_PASSWORD`. Ganti `JWT_SECRET` dengan nilai acak yang aman untuk penggunaan produksi.

`frontend/.env` bersifat opsional:
```env
VITE_API_URL=/api
```
Biarkan `/api` agar memakai proxy Vite. Jika backend berada di domain/port lain, isi URL lengkap, misalnya `http://localhost:5000/api`.

---

## 7. Daftar Endpoint API

| Method | Endpoint | Akses | Deskripsi |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Publik | Login & generate JWT |
| `GET` | `/api/auth/me` | Semua | Profil user aktif + profil guru/siswa |
| `PATCH` | `/api/auth/password` | Semua | Ubah password sendiri |
| `GET` | `/api/operator/stats` | Operator | Statistik dashboard |
| `CRUD` | `/api/operator/users` | Operator | Kelola akun pengguna |
| `CRUD` | `/api/operator/guru` | Operator | Kelola guru + akun |
| `CRUD` | `/api/operator/mapel` | Operator | Kelola mata pelajaran |
| `CRUD` | `/api/operator/kelas` | Operator | Kelola kelas + wali kelas |
| `CRUD` | `/api/operator/siswa` | Operator | Kelola siswa + akun |
| `CRUD` | `/api/operator/jadwal` | Operator | Kelola jadwal + cek bentrok |
| `GET` | `/api/guru/dashboard` | Guru | Ringkasan dashboard guru |
| `GET` | `/api/guru/jadwal` | Guru | Jadwal mengajar guru login |
| `GET` | `/api/guru/mengajar` | Guru | Kombinasi kelas & mapel yang diampu |
| `GET` | `/api/guru/nilai` | Guru | Daftar siswa & nilai per kelas/mapel |
| `POST` | `/api/guru/nilai` | Guru | Simpan/perbarui nilai (single atau `items[]`) |
| `GET` | `/api/siswa/profil` | Siswa | Biodata siswa |
| `GET` | `/api/siswa/dashboard` | Siswa | Ringkasan dashboard siswa |
| `GET` | `/api/siswa/jadwal` | Siswa | Jadwal kelas siswa |
| `GET` | `/api/siswa/nilai` | Siswa | Rekap nilai/transkrip |
| `GET` | `/api/health` | Publik | Cek koneksi backend & database |

Contoh request login:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin_siakad\",\"password\":\"password\"}"
```

Semua endpoint selain login membutuhkan header:
```http
Authorization: Bearer <token>
```

---

## 8. Catatan Skema & Constraint Penting

1. **`nilai_akhir` adalah kolom GENERATED STORED**  
   Backend tidak pernah meng-`INSERT`/`UPDATE` kolom ini. Nilai dihitung otomatis oleh MySQL:
   `(nilai_tugas * 0.30) + (nilai_uts * 0.30) + (nilai_uas * 0.40)`.

2. **Foreign Key `ON DELETE RESTRICT`**  
   Penghapusan data induk (guru, kelas, mapel, siswa, user) akan ditolak dengan pesan ramah jika masih dipakai. Contoh:
   - Guru masih menjadi wali kelas → ganti wali kelas terlebih dahulu.
   - Kelas masih memiliki siswa/jadwal → pindahkan/hapus data terkait.
   - Siswa masih memiliki nilai → hapus nilai terlebih dahulu.
   - Mapel masih dipakai jadwal/nilai → hapus data terkait.

3. **Unique constraint jadwal**  
   `UNIQUE (id_kelas, hari, jam_mulai)` dan `UNIQUE (id_guru, hari, jam_mulai)`. Backend juga memeriksa irisan jam (`jam_mulai < selesai AND jam_selesai > mulai`) agar jadwal tidak tumpang tindih.

4. **Wali kelas unik**  
   Satu guru hanya boleh menjadi wali kelas untuk satu kelas (`kelas.id_wali_kelas` UNIQUE).

5. **Nama jurusan unik**  
   Sesuai skema, satu nama jurusan hanya boleh memiliki satu baris kelas. Jika ingin membuat kelas paralel untuk jurusan yang sama, skema database perlu disesuaikan terlebih dahulu.

---

## 9. Build Produksi

```bash
npm run build
npm start
```
Hasil build frontend berada di `frontend/dist`. Backend Express akan otomatis menyajikan file tersebut jika folder `frontend/dist` tersedia, sehingga aplikasi dapat diakses melalui:
**http://localhost:5000**

Untuk pengembangan, tetap gunakan `npm run dev` (Vite + API terpisah) agar hot reload aktif.

---

## 10. Troubleshooting

| Masalah | Penyebab & Solusi |
| --- | --- |
| `GAGAL TERHUBUNG KE MYSQL` | MySQL XAMPP belum Start, database belum diimpor, atau `.env` salah. Jalankan `npm run check-db`. |
| `ER_BAD_DB_ERROR: Unknown database` | Database `db_siakad_assaabiq` belum dibuat. Jalankan `import-db.bat` atau impor via phpMyAdmin. |
| Login gagal padahal akun seed | Pastikan password `password` (huruf kecil semua). Cek status akun di menu Akun Pengguna. |
| `EADDRINUSE` port 5000 | Port dipakai proses lain. Hentikan proses tersebut atau ubah `PORT` di `backend/.env`. |
| Frontend tidak bisa akses API | Pastikan backend berjalan di port 5000 dan `VITE_API_URL=/api`. Vite proxy diatur di `vite.config.js`. |
| `npm` diblokir PowerShell | Jalankan `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, atau gunakan `npm.cmd run dev`. |
| Hapus data ditolak | Itu adalah proteksi foreign key. Baca pesan error; hapus/pindahkan data terkait terlebih dahulu. |
| Import SQL gagal “table already exists” | Database sudah pernah diimpor. Lewati import, atau hapus database di phpMyAdmin lalu impor ulang (data lama hilang). |
| Transkrip tidak tercetak rapi | Saat dialog print, pilih ukuran **A4**, margin default, dan aktifkan **Background graphics** agar warna kop/tabel tercetak. |

---

## 11. Keamanan & Catatan Produksi

- Ganti `JWT_SECRET` dan password database sebelum dipakai di lingkungan nyata.
- Aplikasi ini ditujukan untuk jaringan lokal sekolah. Untuk akses publik, gunakan HTTPS, batasi CORS, dan pertimbangkan rate limiting.
- Simpan file `.env` di luar repositori publik (sudah masuk `.gitignore`).
- Backup database secara berkala melalui phpMyAdmin/`mysqldump`.

---

**Dibuat untuk SMK AS-SAABIQ Singaparna**  
Jl. Raya Timur Borolong No. 175, Singaparna, Kabupaten Tasikmalaya, Jawa Barat
