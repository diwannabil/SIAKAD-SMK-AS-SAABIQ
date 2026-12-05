@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==========================================================
echo   MENJALANKAN SIAKAD SMK AS-SAABIQ SINGAPARNA
echo ==========================================================
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:5000
echo.
echo   Tekan CTRL+C untuk menghentikan server.
echo ==========================================================
echo.
call npm run dev
pause
