@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
if errorlevel 1 pause & exit /b 1
set CS_MYSQL=1
node server.js
pause
