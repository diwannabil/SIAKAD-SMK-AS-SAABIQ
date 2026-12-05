# PRODUCT REQUIREMENTS DOCUMENT (PRD)
**Nama Proyek:** Sistem Informasi Akademik (SIAKAD) SMK AS-SAABIQ Singaparna  
**Target Penggunaan:** Instruksi Generasi Kode untuk AI Coding Agent (OpenCode)  
**Arsitektur:** Monorepo Terpisah (`frontend/` dan `backend/`)  

---

## 1. Ringkasan Proyek & Tujuan
Membangun aplikasi web **SIAKAD SMK AS-SAABIQ Singaparna** berbasis *multi-user* (Operator, Guru, Siswa) untuk menggantikan proses administrasi akademik manual. Sistem ini terhubung langsung ke basis data MySQL (`db_siakad_assaabiq`) yang dijalankan melalui XAMPP. Aplikasi harus mengadopsi identitas visual SMK AS-SAABIQ Singaparna (palet warna dominan Kuning Emas `#FACC15` / `#EAB308`, Hitam/Charcoal `#18181B`, dan aksen Putih/Abu-abu bersih).

---

## 2. Tech Stack & Struktur Direktori

### A. Tech Stack
* **Frontend (`/frontend`):** React (JavaScript/JSX), Vite, Tailwind CSS, React Router DOM, Axios, Lucide React (ikon), `react-to-print` atau `jspdf` (untuk cetak transkrip nilai siswa).
* **Backend (`/backend`):** Node.js, Express.js, `mysql2` (dengan *connection pool*), `jsonwebtoken` (JWT untuk autentikasi), `bcryptjs` (untuk verifikasi hash password dari MySQL/PHP `$2y$10$...`), `cors`, `dotenv`.
* **Database:** MySQL / MariaDB via XAMPP (Nama DB: `db_siakad_assaabiq`, port default `3306`, user `root`, password kosong `""`).

### B. Struktur Folder Target
OpenCode wajib memisahkan kode ke dalam struktur direktori berikut di dalam root project:
```text
SIAKAD-SMK-ASSAABIQ/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # Koneksi pool mysql2 ke db_siakad_assaabiq
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # Verifikasi JWT token
│   │   │   └── roleMiddleware.js     # Validasi RBAC ('Operator', 'Guru', 'Siswa')
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── operatorController.js
│   │   │   ├── guruController.js
│   │   │   └── siswaController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── operatorRoutes.js
│   │   │   ├── guruRoutes.js
│   │   │   └── siswaRoutes.js
│   │   └── app.js                    # Entry point Express server (Port 5000)
│   ├── .env
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── logo-assaabiq.jpg         # Salin dari "LOGO AS-SAABIQ Singaparna.jpg"
    ├── src/
    │   ├── api/
    │   │   └── axiosInstance.js      # Konfigurasi baseURL + interceptor Bearer Token
    │   ├── context/
    │   │   └── AuthContext.jsx       # State user login, token, & role
    │   ├── components/
    │   │   ├── Sidebar.jsx           # Navigasi dinamis sesuai role
    │   │   ├── Navbar.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── operator/             # Dashboard, Users, Guru, Mapel, Kelas, Siswa, Jadwal
    │   │   ├── guru/                 # Dashboard, JadwalMengajar, InputNilai
    │   │   └── siswa/                # Dashboard, JadwalKelas, TranskripNilai (Cetak)
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── tailwind.config.js
    └── package.json
```

---

## 3. Spesifikasi Skema Database (`db_siakad_assaabiq`)
Backend **tidak perlu** membuat ulang tabel dari nol jika `db_siakad_assaabiq.sql` sudah diimpor ke XAMPP, namun seluruh query SQL di backend **wajib mematuhi skema tabel dan batasan relasi berikut secara presisi**:

1. **`users`**: `id_user` (PK, AI), `username` (UNIQUE), `password` (bcrypt hash), `nama_lengkap`, `role` (`ENUM('Operator', 'Guru', 'Siswa')`), `status` (`ENUM('Aktif', 'Nonaktif')`).
2. **`guru`**: `id_guru` (PK, AI), `id_user` (FK -> `users.id_user`, UNIQUE), `NUPTK` (UNIQUE), `nama_guru`, `jenis_kelamin` (`ENUM('L','P')`), `no_telepon`, `email`, `alamat`.
3. **`mata_pelajaran`**: `id_mapel` (PK, AI), `kode_mapel` (UNIQUE), `nama_mapel`, `jam_per_minggu` (INT).
4. **`kelas`**: `id_kelas` (PK, AI), `nama_jurusan` (UNIQUE — contoh: `PPLG`, `TJKT`, `MPLB`, `AKL`, `TO`), `tingkat` (INT — `10`, `11`, `12`), `id_wali_kelas` (FK -> `guru.id_guru`, UNIQUE).
5. **`siswa`**: `NIS` (PK, VARCHAR), `id_user` (FK -> `users.id_user`, UNIQUE), `NISN` (UNIQUE), `nama_siswa`, `jenis_kelamin` (`ENUM('L','P')`), `tempat_lahir`, `tanggal_lahir`, `alamat`, `nama_orang_tua`, `id_kelas` (FK -> `kelas.id_kelas`).
6. **`jadwal_pelajaran`**: `id_jadwal` (PK, AI), `id_kelas` (FK), `id_mapel` (FK), `id_guru` (FK), `hari` (`ENUM('Senin'..'Sabtu')`), `jam_mulai` (TIME), `jam_selesai` (TIME), `ruangan`.
   * *Constraint Penting:* `UNIQUE (id_kelas, hari, jam_mulai)` dan `UNIQUE (id_guru, hari, jam_mulai)`.
7. **`nilai_akademik`**: `id_nilai` (PK, AI), `NIS` (FK), `id_mapel` (FK), `semester` (`ENUM('Ganjil','Genap')`), `tahun_ajaran`, `nilai_tugas` (0–100), `nilai_uts` (0–100), `nilai_uas` (0–100), `nilai_akhir` (**GENERATED ALWAYS AS `((nilai_tugas*0.30)+(nilai_uts*0.30)+(nilai_uas*0.40))` STORED**).
   * *Constraint Penting:* `UNIQUE (NIS, id_mapel, semester, tahun_ajaran)`.

> **Catatan Teknis untuk Backend:**
> * Karena `nilai_akhir` adalah kolom `STORED` otomatis di MySQL, query `INSERT` dan `UPDATE` ke tabel `nilai_akademik` **tidak boleh** menyertakan kolom `nilai_akhir` secara manual.
> * Seluruh Foreign Key menggunakan aturan `ON DELETE RESTRICT`. Tangkap error MySQL kode `ER_ROW_IS_REFERENCED_2` (errno `1451`) saat menghapus data induk (Guru, Kelas, Mapel, Siswa, User) dan kembalikan respons HTTP `400` dengan pesan yang ramah pengguna (misal: *"Data tidak dapat dihapus karena masih digunakan pada data kelas/jadwal/nilai."*).
> * Tangkap error MySQL kode `ER_DUP_ENTRY` (errno `1062`) saat input/update dan tampilkan pesan spesifik (misal: *"Jadwal bentrok untuk kelas atau guru pada hari dan jam tersebut"*, *"NUPTK/NISN/Username sudah terdaftar"*, atau *"Satu guru hanya bisa menjadi wali kelas untuk 1 kelas"*).

---

## 4. Kebutuhan Fungsional per Peran (Role-Based Access Control)

### A. Autentikasi (Semua Peran)
* **Login (`POST /api/auth/login`):**
  * Input: `username` dan `password`.
  * Validasi: Cek `username` di tabel `users` dan pastikan `status === 'Aktif'`. Verifikasi password menggunakan `bcryptjs.compare()` (catatan: `bcryptjs` mendukung hash `$2y$` bawaan seed SQL laporan).
  * Output: Token JWT berisi `{ id_user, username, nama_lengkap, role }` serta profil spesifik (`id_guru` jika Guru, `NIS` dan `id_kelas` jika Siswa).
* **Ubah Password / Profil Dasar (`GET /api/auth/me`).**

### B. Peran 1: Operator (`role === 'Operator'`)
Operator bertindak sebagai administrator utama yang mengelola seluruh data master dan penjadwalan:
1. **Dashboard Ringkasan:** Menampilkan total Siswa, total Guru, total Kelas (5 jurusan: PPLG, TJKT, MPLB, AKL, TO), total Mata Pelajaran, dan total Jadwal aktif.
2. **Manajemen Akun Pengguna (`users`):** CRUD akun pengguna, mengubah `status` (`Aktif`/`Nonaktif`), serta reset password (di-hash dengan `bcryptjs`).
3. **Manajemen Data Guru (`guru`):**
   * CRUD data guru (`NUPTK`, `nama_guru`, `jenis_kelamin`, `no_telepon`, `email`, `alamat`).
   * Saat membuat guru baru, sistem dapat sekaligus membuat akun di tabel `users` dengan `role = 'Guru'` dalam satu transaksi database (`BEGIN TRANSACTION`).
4. **Manajemen Mata Pelajaran (`mata_pelajaran`):** CRUD `kode_mapel`, `nama_mapel`, dan `jam_per_minggu`.
5. **Manajemen Kelas (`kelas`):**
   * CRUD `nama_jurusan`, `tingkat` (10, 11, 12), dan pemilihan `id_wali_kelas` (dropdown dari daftar guru yang belum menjadi wali kelas).
6. **Manajemen Data Siswa (`siswa`):**
   * CRUD data siswa (`NIS`, `NISN`, `nama_siswa`, `jenis_kelamin`, `tempat_lahir`, `tanggal_lahir`, `alamat`, `nama_orang_tua`, `id_kelas`).
   * Otomatis membuatkan akun login di tabel `users` (`username` default = `NIS`, `role = 'Siswa'`) menggunakan transaksi database.
   * Fitur pencarian dan filter siswa berdasarkan kelas/jurusan.
7. **Penyusunan Jadwal Pelajaran (`jadwal_pelajaran`):**
   * CRUD jadwal (`id_kelas`, `id_mapel`, `id_guru`, `hari`, `jam_mulai`, `jam_selesai`, `ruangan`).
   * Menampilkan tabel jadwal terpadu (JOIN `kelas`, `mata_pelajaran`, `guru`) yang diurutkan berdasarkan hari (`Senin`–`Sabtu`) dan `jam_mulai`.

### C. Peran 2: Guru (`role === 'Guru'`)
Guru hanya dapat mengakses jadwal mengajar dan mengelola nilai pada mata pelajaran yang diampunya:
1. **Dashboard Guru:** Menampilkan profil singkat guru, status apakah menjabat sebagai wali kelas, dan ringkasan jadwal mengajar hari ini.
2. **Jadwal Mengajar (`GET /api/guru/jadwal`):** Menampilkan daftar kelas, mata pelajaran, hari, jam, dan ruangan khusus milik guru yang sedang login (`WHERE j.id_guru = ?`).
3. **Kelola & Input Nilai Akademik (`nilai_akademik`):**
   * Guru memilih Kelas dan Mata Pelajaran yang diampunya (berdasarkan relasi di `jadwal_pelajaran`), serta filter `semester` (`Ganjil`/`Genap`) dan `tahun_ajaran` (misal: `2025/2026`).
   * Menampilkan daftar seluruh siswa pada kelas tersebut beserta status nilai mereka.
   * Form input/edit `nilai_tugas`, `nilai_uts`, dan `nilai_uas` (validasi frontend & backend wajib rentang `0` sampai `100`).
   * Menampilkan pratinjau perhitungan langsung (`0.3 * tugas + 0.3 * uts + 0.4 * uas`) dan menyimpan ke database (`INSERT ... ON DUPLICATE KEY UPDATE` atau endpoint `POST`/`PUT`).

### D. Peran 3: Siswa (`role === 'Siswa'`)
Siswa memiliki akses baca (*read-only*) terhadap data pribadinya, jadwal kelasnya, dan cetak transkrip nilai:
1. **Dashboard & Biodata Siswa (`GET /api/siswa/profil`):** Menampilkan kartu identitas siswa lengkap (`NIS`, `NISN`, `nama_siswa`, `tingkat` & `nama_jurusan`, nama Wali Kelas, TTL, alamat, nama orang tua).
2. **Jadwal Pelajaran Kelas (`GET /api/siswa/jadwal`):** Menampilkan seluruh jadwal pelajaran berdasarkan `id_kelas` siswa tersebut, dikelompokkan/diurutkan berdasarkan hari (`Senin`–`Sabtu`).
3. **Transkrip & Cetak Rekap Nilai (`GET /api/siswa/nilai`):**
   * Filter berdasarkan `semester` (`Ganjil`/`Genap`) dan `tahun_ajaran`.
   * Menampilkan tabel nilai per mata pelajaran (`kode_mapel`, `nama_mapel`, `nilai_tugas`, `nilai_uts`, `nilai_uas`, `nilai_akhir`, serta predikat huruf: A $\ge$ 85, B $\ge$ 75, C $\ge$ 65, D $<$ 65) dan rata-rata keseluruhan.
   * **Tombol "Cetak Transkrip Nilai"**: Membuka tampilan khusus cetak (*print-friendly stylesheet* `@media print`) lengkap dengan kop surat **SMK AS-SAABIQ SINGAPARNA** (Jl. Raya Timur Borolong No. 175, Singaparna, Kab. Tasikmalaya), logo sekolah, biodata siswa, tabel nilai, dan kolom tanda tangan Wali Kelas / Kepala Sekolah.

---

## 5. Daftar Endpoint API Backend (RESTful)

| Method | Endpoint | Akses Role | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Publik | Login & generate JWT token |
| `GET` | `/api/auth/me` | Semua | Ambil data user & profil aktif |
| `GET` | `/api/operator/stats` | Operator | Statistik jumlah data dashboard |
| `CRUD` | `/api/operator/users` | Operator | Kelola akun pengguna |
| `CRUD` | `/api/operator/guru` | Operator | Kelola data guru (+ akun user) |
| `CRUD` | `/api/operator/mapel` | Operator | Kelola mata pelajaran |
| `CRUD` | `/api/operator/kelas` | Operator | Kelola kelas & penugasan wali kelas |
| `CRUD` | `/api/operator/siswa` | Operator | Kelola data siswa (+ akun user) |
| `CRUD` | `/api/operator/jadwal` | Operator | Kelola jadwal pelajaran & cek bentrok |
| `GET` | `/api/guru/jadwal` | Guru | Lihat jadwal mengajar guru login |
| `GET` | `/api/guru/nilai` | Guru | Ambil daftar siswa & nilai per kelas/mapel |
| `POST` | `/api/guru/nilai` | Guru | Simpan / perbarui nilai tugas, UTS, UAS |
| `GET` | `/api/siswa/profil` | Siswa | Lihat biodata siswa, kelas, & wali kelas |
| `GET` | `/api/siswa/jadwal` | Siswa | Lihat jadwal pelajaran kelas siswa |
| `GET` | `/api/siswa/nilai` | Siswa | Lihat & cetak rekap nilai akhir siswa |

---

## 6. Instruksi Eksekusi untuk OpenCode
Setelah menyimpan file `PRD.md` ini ke dalam folder proyek, jalankan perintah berikut pada OpenCode:

> *"Baca file `PRD.md` dan `db_siakad_assaabiq.sql`. Buatkan aplikasi fullstack SIAKAD SMK AS-SAABIQ Singaparna dengan memisahkan folder `backend/` (Node.js + Express + mysql2) dan `frontend/` (React + Vite + Tailwind CSS). Pastikan koneksi MySQL mengarah ke database `db_siakad_assaabiq` di XAMPP, tangani semua error constraint SQL (`ER_DUP_ENTRY` dan `ER_ROW_IS_REFERENCED_2`) dengan pesan bahasa Indonesia yang jelas, gunakan tema warna kuning emas dan hitam sesuai logo sekolah (`LOGO AS-SAABIQ Singaparna.jpg`), dan buatkan script `npm install` serta panduan menjalankannya."*