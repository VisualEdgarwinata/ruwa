@echo off
echo.
echo  ================================
echo   RUWA — Deploy ke Netlify
echo  ================================
echo.

cd /d "%~dp0"

set /p msg="Deskripsi perubahan: "

git add .
git commit -m "%msg%"
git push

echo.
echo  ================================
echo   Berhasil! Website terupdate.
echo   Tunggu 30 detik lalu refresh:
echo   https://ruwa-id.netlify.app
echo  ================================
echo.
pause
