-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 02 Des 2026 pada 16.44
-- Versi server: 10.11.19-MariaDB
-- Versi PHP: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Basis data: `db_siakad_assaabiq`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `guru`
--

CREATE TABLE `guru` (
  `id_guru` int(11) NOT NULL,
  `id_user` int(11) NOT NULL,
  `NUPTK` varchar(20) NOT NULL,
  `nama_guru` varchar(100) NOT NULL,
  `jenis_kelamin` enum('L','P') NOT NULL,
  `no_telepon` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `alamat` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `guru`
--

INSERT INTO `guru` (`id_guru`, `id_user`, `NUPTK`, `nama_guru`, `jenis_kelamin`, `no_telepon`, `email`, `alamat`) VALUES
(1, 2, '1234567890123451', 'Ahmad Fauzi, S.Kom.', 'L', '081234567801', 'ahmad.fauzi@smkassaabiq.sch.id', 'Singaparna, Tasikmalaya'),
(2, 3, '1234567890123452', 'Siti Aminah, S.Pd.', 'P', '081234567802', 'siti.aminah@smkassaabiq.sch.id', 'Cipasung, Tasikmalaya'),
(3, 4, '1234567890123453', 'Budi Santoso, S.T.', 'L', '081234567803', 'budi.santoso@smkassaabiq.sch.id', 'Mangunreja, Tasikmalaya'),
(4, 5, '1234567890123454', 'Rina Marlina, S.E.', 'P', '081234567804', 'rina.marlina@smkassaabiq.sch.id', 'Leuwisari, Tasikmalaya'),
(5, 6, '1234567890123455', 'Dedi Kurniawan, S.Kom.', 'L', '081234567805', 'dedi.kurniawan@smkassaabiq.sch.id', 'Sariwangi, Tasikmalaya');

-- --------------------------------------------------------

--
-- Struktur dari tabel `jadwal_pelajaran`
--

CREATE TABLE `jadwal_pelajaran` (
  `id_jadwal` int(11) NOT NULL,
  `id_kelas` int(11) NOT NULL,
  `id_mapel` int(11) NOT NULL,
  `id_guru` int(11) NOT NULL,
  `hari` enum('Senin','Selasa','Rabu','Kamis','Jumat','Sabtu') NOT NULL,
  `jam_mulai` time NOT NULL,
  `jam_selesai` time NOT NULL,
  `ruangan` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `jadwal_pelajaran`
--

INSERT INTO `jadwal_pelajaran` (`id_jadwal`, `id_kelas`, `id_mapel`, `id_guru`, `hari`, `jam_mulai`, `jam_selesai`, `ruangan`) VALUES
(1, 1, 1, 1, 'Senin', '07:30:00', '10:30:00', 'Lab Komputer Utama'),
(2, 1, 2, 5, 'Selasa', '07:30:00', '11:30:00', 'Lab RPL 2'),
(3, 2, 3, 5, 'Senin', '07:30:00', '10:30:00', 'Lab TKJ'),
(4, 4, 5, 4, 'Rabu', '08:00:00', '11:00:00', 'Ruang 04');

-- --------------------------------------------------------

--
-- Struktur dari tabel `kelas`
--

CREATE TABLE `kelas` (
  `id_kelas` int(11) NOT NULL,
  `nama_jurusan` varchar(50) NOT NULL,
  `tingkat` int(11) NOT NULL,
  `id_wali_kelas` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `kelas`
--

INSERT INTO `kelas` (`id_kelas`, `nama_jurusan`, `tingkat`, `id_wali_kelas`) VALUES
(1, 'PPLG', 11, 1),
(2, 'TJKT', 11, 5),
(3, 'MPLB', 11, 2),
(4, 'AKL', 11, 4),
(5, 'TO', 11, 3);

-- --------------------------------------------------------

--
-- Struktur dari tabel `mata_pelajaran`
--

CREATE TABLE `mata_pelajaran` (
  `id_mapel` int(11) NOT NULL,
  `kode_mapel` varchar(20) NOT NULL,
  `nama_mapel` varchar(100) NOT NULL,
  `jam_per_minggu` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `mata_pelajaran`
--

INSERT INTO `mata_pelajaran` (`id_mapel`, `kode_mapel`, `nama_mapel`, `jam_per_minggu`) VALUES
(1, 'MP-01', 'Basis Data', 4),
(2, 'MP-02', 'Pemrograman Web', 6),
(3, 'MP-03', 'Administrasi Infrastruktur Jaringan', 4),
(4, 'MP-04', 'Matematika', 4),
(5, 'MP-05', 'Akuntansi Dasar', 4);

-- --------------------------------------------------------

--
-- Struktur dari tabel `nilai_akademik`
--

CREATE TABLE `nilai_akademik` (
  `id_nilai` int(11) NOT NULL,
  `NIS` varchar(20) NOT NULL,
  `id_mapel` int(11) NOT NULL,
  `semester` enum('Ganjil','Genap') NOT NULL,
  `tahun_ajaran` varchar(20) NOT NULL,
  `nilai_tugas` decimal(5,2) DEFAULT NULL CHECK (`nilai_tugas` between 0 and 100),
  `nilai_uts` decimal(5,2) DEFAULT NULL CHECK (`nilai_uts` between 0 and 100),
  `nilai_uas` decimal(5,2) DEFAULT NULL CHECK (`nilai_uas` between 0 and 100),
  `nilai_akhir` decimal(5,2) GENERATED ALWAYS AS (`nilai_tugas` * 0.30 + `nilai_uts` * 0.30 + `nilai_uas` * 0.40) STORED
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `nilai_akademik`
--

INSERT INTO `nilai_akademik` (`id_nilai`, `NIS`, `id_mapel`, `semester`, `tahun_ajaran`, `nilai_tugas`, `nilai_uts`, `nilai_uas`) VALUES
(1, '24251001', 1, 'Ganjil', '2025/2026', 85.00, 80.00, 95.00),
(2, '24251001', 2, 'Ganjil', '2025/2026', 88.00, 85.00, 86.00),
(3, '24251002', 1, 'Ganjil', '2025/2026', 90.00, 88.00, 92.00),
(4, '24251003', 3, 'Ganjil', '2025/2026', 78.00, 75.00, 82.00),
(5, '24251004', 5, 'Ganjil', '2025/2026', 84.00, 82.00, 88.00);

-- --------------------------------------------------------

--
-- Struktur dari tabel `siswa`
--

CREATE TABLE `siswa` (
  `NIS` varchar(20) NOT NULL,
  `id_user` int(11) NOT NULL,
  `NISN` varchar(20) NOT NULL,
  `nama_siswa` varchar(100) NOT NULL,
  `jenis_kelamin` enum('L','P') NOT NULL,
  `tempat_lahir` varchar(50) DEFAULT NULL,
  `tanggal_lahir` date DEFAULT NULL,
  `alamat` varchar(255) DEFAULT NULL,
  `nama_orang_tua` varchar(100) DEFAULT NULL,
  `id_kelas` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `siswa`
--

INSERT INTO `siswa` (`NIS`, `id_user`, `NISN`, `nama_siswa`, `jenis_kelamin`, `tempat_lahir`, `tanggal_lahir`, `alamat`, `nama_orang_tua`, `id_kelas`) VALUES
('24251001', 7, '0081234561', 'Rizki Ramadhan', 'L', 'Tasikmalaya', '2008-05-12', 'Kp. Borolong, Singaparna', 'H. Asep Saepudin', 1),
('24251002', 8, '0081234562', 'Nisa Nurjanah', 'P', 'Tasikmalaya', '2008-08-20', 'Kp. Cikunir, Singaparna', 'Ujang Suryana', 1),
('24251003', 9, '0081234563', 'Fajar Nugraha', 'L', 'Garut', '2008-02-14', 'Kp. Sukamaju, Leuwisari', 'Dadan Ramdani', 2),
('24251004', 10, '0081234564', 'Putri Rahmawati', 'P', 'Tasikmalaya', '2008-11-03', 'Kp. Cipasung, Singaparna', 'Endang Kusmana', 4),
('24251005', 11, '0081234565', 'Ilham Maulana', 'L', 'Tasikmalaya', '2008-07-19', 'Kp. Cipakat, Singaparna', 'Tatang Sutisna', 5);

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id_user` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nama_lengkap` varchar(100) NOT NULL,
  `role` enum('Operator','Guru','Siswa') NOT NULL,
  `status` enum('Aktif','Nonaktif') DEFAULT 'Aktif'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id_user`, `username`, `password`, `nama_lengkap`, `role`, `status`) VALUES
(1, 'admin_siakad', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Hendra Wijaya', 'Operator', 'Aktif'),
(2, 'guru_ahmad', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Ahmad Fauzi, S.Kom.', 'Guru', 'Aktif'),
(3, 'guru_siti', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Siti Aminah, S.Pd.', 'Guru', 'Aktif'),
(4, 'guru_budi', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Budi Santoso, S.T.', 'Guru', 'Aktif'),
(5, 'guru_rina', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Rina Marlina, S.E.', 'Guru', 'Aktif'),
(6, 'guru_dedi', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Dedi Kurniawan, S.Kom.', 'Guru', 'Aktif'),
(7, '24251001', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Rizki Ramadhan', 'Siswa', 'Aktif'),
(8, '24251002', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Nisa Nurjanah', 'Siswa', 'Aktif'),
(9, '24251003', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Fajar Nugraha', 'Siswa', 'Aktif'),
(10, '24251004', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Putri Rahmawati', 'Siswa', 'Aktif'),
(11, '24251005', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Ilham Maulana', 'Siswa', 'Aktif');

--
-- Indeks untuk tabel yang dibuang
--

--
-- Indeks untuk tabel `guru`
--
ALTER TABLE `guru`
  ADD PRIMARY KEY (`id_guru`),
  ADD UNIQUE KEY `id_user` (`id_user`),
  ADD UNIQUE KEY `NUPTK` (`NUPTK`);

--
-- Indeks untuk tabel `jadwal_pelajaran`
--
ALTER TABLE `jadwal_pelajaran`
  ADD PRIMARY KEY (`id_jadwal`),
  ADD UNIQUE KEY `uq_jadwal_kelas` (`id_kelas`,`hari`,`jam_mulai`),
  ADD UNIQUE KEY `uq_jadwal_guru` (`id_guru`,`hari`,`jam_mulai`),
  ADD KEY `fk_jadwal_mapel` (`id_mapel`);

--
-- Indeks untuk tabel `kelas`
--
ALTER TABLE `kelas`
  ADD PRIMARY KEY (`id_kelas`),
  ADD UNIQUE KEY `nama_jurusan` (`nama_jurusan`),
  ADD UNIQUE KEY `id_wali_kelas` (`id_wali_kelas`);

--
-- Indeks untuk tabel `mata_pelajaran`
--
ALTER TABLE `mata_pelajaran`
  ADD PRIMARY KEY (`id_mapel`),
  ADD UNIQUE KEY `kode_mapel` (`kode_mapel`);

--
-- Indeks untuk tabel `nilai_akademik`
--
ALTER TABLE `nilai_akademik`
  ADD PRIMARY KEY (`id_nilai`),
  ADD UNIQUE KEY `uq_nilai_siswa` (`NIS`,`id_mapel`,`semester`,`tahun_ajaran`),
  ADD KEY `fk_nilai_mapel` (`id_mapel`);

--
-- Indeks untuk tabel `siswa`
--
ALTER TABLE `siswa`
  ADD PRIMARY KEY (`NIS`),
  ADD UNIQUE KEY `id_user` (`id_user`),
  ADD UNIQUE KEY `NISN` (`NISN`),
  ADD KEY `fk_kelas_siswa` (`id_kelas`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `guru`
--
ALTER TABLE `guru`
  MODIFY `id_guru` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `jadwal_pelajaran`
--
ALTER TABLE `jadwal_pelajaran`
  MODIFY `id_jadwal` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `kelas`
--
ALTER TABLE `kelas`
  MODIFY `id_kelas` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `mata_pelajaran`
--
ALTER TABLE `mata_pelajaran`
  MODIFY `id_mapel` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `nilai_akademik`
--
ALTER TABLE `nilai_akademik`
  MODIFY `id_nilai` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id_user` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `guru`
--
ALTER TABLE `guru`
  ADD CONSTRAINT `fk_user_guru` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `jadwal_pelajaran`
--
ALTER TABLE `jadwal_pelajaran`
  ADD CONSTRAINT `fk_jadwal_guru` FOREIGN KEY (`id_guru`) REFERENCES `guru` (`id_guru`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_jadwal_kelas` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_jadwal_mapel` FOREIGN KEY (`id_mapel`) REFERENCES `mata_pelajaran` (`id_mapel`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `kelas`
--
ALTER TABLE `kelas`
  ADD CONSTRAINT `fk_wali_kelas` FOREIGN KEY (`id_wali_kelas`) REFERENCES `guru` (`id_guru`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `nilai_akademik`
--
ALTER TABLE `nilai_akademik`
  ADD CONSTRAINT `fk_nilai_mapel` FOREIGN KEY (`id_mapel`) REFERENCES `mata_pelajaran` (`id_mapel`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_nilai_siswa` FOREIGN KEY (`NIS`) REFERENCES `siswa` (`NIS`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `siswa`
--
ALTER TABLE `siswa`
  ADD CONSTRAINT `fk_kelas_siswa` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_user_siswa` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
