@echo off
cd /d "%~dp0"
echo Starting Hotel Management on http://localhost:3000
echo Keep this window open while using the website.
npm run dev -- --port 3000
pause
