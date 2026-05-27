@echo off
cd /d "%~dp0"
start "Hotel Management Server" cmd /k "cd /d ""%~dp0"" && npm run dev -- --port 3000"
timeout /t 5 /nobreak >nul
start http://localhost:3000/rooms-list
