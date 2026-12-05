@echo off
chcp 65001 >nul
echo ==========================================================
echo   SETUP SIAKAD SMK AS-SAABIQ SINGAPARNA
echo ==========================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js belum terpasang. Unduh dari https://nodejs.org/
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [X] npm tidak ditemukan. Pastikan instalasi Node.js sudah benar.
  pause
  exit /b 1
)

echo [1/3] Memasang dependensi root, backend, dan frontend...
call npm install
if errorlevel 1 (
  echo.
  echo [X] npm install gagal. Periksa koneksi internet lalu jalankan ulang.
  pause
  exit /b 1
)

echo.
echo [2/3] Menyiapkan file konfigurasi .env...
if not exist "backend\.env" (
  if exist "backend\.env.example" copy "backend\.env.example" "backend\.env" >nul
  echo     - backend\.env dibuat dari backend\.env.example
) else (
  echo     - backend\.env sudah ada
)
if not exist "frontend\.env" (
  if exist "frontend\.env.example" copy "frontend\.env.example" "frontend\.env" >nul
  echo     - frontend\.env dibuat dari frontend\.env.example
) else (
  echo     - frontend\.env sudah ada
)

echo.
echo [3/3] Memeriksa koneksi database...
call npm run check-db
if errorlevel 1 (
  echo.
  echo [!] Database belum siap. Jalankan import-db.bat atau impor manual
  echo     db_siakad_assaabiq.sql melalui phpMyAdmin, lalu jalankan setup lagi.
)

echo.
echo ==========================================================
echo   SETUP SELESAI
echo ==========================================================
echo   Jalankan aplikasi dengan: start-dev.bat
echo   Atau manual           : npm run dev
echo   Frontend              : http://localhost:5173
echo   Backend API           : http://localhost:5000
echo.
echo   Akun demo (password: password)
echo   - Operator : admin_siakad
echo   - Guru     : guru_ahmad
echo   - Siswa    : 24251001
echo ==========================================================
pause
