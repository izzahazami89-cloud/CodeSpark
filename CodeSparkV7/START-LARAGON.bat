@echo off
cd /d "%~dp0"
rem (kata laluan guru tidak perlu untuk guna setempat)
echo Membuka CodeSpark di http://localhost:8080
start "" http://localhost:8080
node server.js
pause
