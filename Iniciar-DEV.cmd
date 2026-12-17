@echo off
cd /d "%~dp0"
if not exist node_modules\vite\package.json (
 call npm install --ignore-scripts || exit /b 1
)
call npm run dev
pause
