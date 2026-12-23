@echo off
rem Opens the Darzi website on this computer. Needs Node.js (nodejs.org).
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get it from https://nodejs.org and try again.
  pause
  exit /b 1
)
echo Starting the Darzi website. Keep this window open while you use it.
call npx --yes http-server . -p 5500 -o -c-1
pause
