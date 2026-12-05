@echo off
chcp 65001 >nul
echo ==========================================================
echo   IMPORT DATABASE db_siakad_assaabiq (XAMPP)
echo ==========================================================
echo.

set "MYSQL=C:\xampp\mysql\bin\mysql.exe"
if not exist "%MYSQL%" (
  echo [X] MySQL XAMPP tidak ditemukan di %MYSQL%
  echo     Sesuaikan path MYSQL pada file import-db.bat.
  pause
  exit /b 1
)

echo [!] Pastikan modul MySQL pada XAMPP Control Panel sudah berjalan.
echo [!] Script ini untuk database BARU. Jika database sudah pernah diimpor,
echo     gunakan phpMyAdmin untuk menghapus lalu mengimpor ulang.
echo.
choice /c YN /m "Lanjutkan import database"
if errorlevel 2 exit /b 0

echo.
echo [1/2] Membuat database db_siakad_assaabiq...
"%MYSQL%" -u root -e "CREATE DATABASE IF NOT EXISTS db_siakad_assaabiq CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
if errorlevel 1 (
  echo [X] Gagal membuat database. Periksa layanan MySQL XAMPP.
  pause
  exit /b 1
)

echo [2/2] Mengimpor db_siakad_assaabiq.sql...
"%MYSQL%" -u root db_siakad_assaabiq < "%~dp0db_siakad_assaabiq.sql"
if errorlevel 1 (
  echo.
  echo [X] Import gagal. Kemungkinan tabel sudah ada.
  echo     Buka phpMyAdmin, hapus database db_siakad_assaabiq, lalu impor ulang.
  pause
  exit /b 1
)

echo.
echo [OK] Database berhasil diimpor.
echo      Verifikasi dengan: npm run check-db
pause
