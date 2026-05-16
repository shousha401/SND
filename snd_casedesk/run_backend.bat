@echo off
chcp 65001 >nul
title SND CaseDesk Backend
echo =========================================
echo  SND CaseDesk - Backend Server
echo =========================================
echo.

set BASE=C:\SND_CaseDesk
if not exist "%BASE%" mkdir "%BASE%"
if not exist "%BASE%\data" mkdir "%BASE%\data"
if not exist "%BASE%\uploads" mkdir "%BASE%\uploads"
if not exist "%BASE%\audio" mkdir "%BASE%\audio"
if not exist "%BASE%\logs" mkdir "%BASE%\logs"
if not exist "%BASE%\exports" mkdir "%BASE%\exports"
if not exist "%BASE%\indexes" mkdir "%BASE%\indexes"

cd /d "%~dp0backend"

if not exist ".venv" (
    echo Creating Python virtual environment...
    python -m venv .venv
)

call .venv\Scripts\activate.bat

echo Installing dependencies...
pip install -r requirements.txt >nul 2>&1

echo.
echo Starting SND CaseDesk API Server...
echo API Docs: http://localhost:8000/docs
echo.

uvicorn main:app --host 0.0.0.0 --port 8000 --reload

pause
