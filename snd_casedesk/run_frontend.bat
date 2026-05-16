@echo off
chcp 65001 >nul
title SND CaseDesk Frontend
echo =========================================
echo  SND CaseDesk - Frontend
echo =========================================
echo.

cd /d "%~dp0app"

echo Installing dependencies...
call npm install

echo.
echo Starting SND CaseDesk Frontend...
echo URL: http://localhost:3000
echo.

npm run dev

pause
