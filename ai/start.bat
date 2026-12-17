@echo off
title FixMate AI Service (Port 8000)
cd /d "%~dp0"

echo ===================================================
echo   FixMate AI Service (qwen2.5:1.5b)
echo   Endpoint: http://localhost:8000
echo ===================================================
echo.

if not exist ".venv\Scripts\python.exe" (
    echo Python virtual environment not found.
    echo Follow README.md to create .venv and install dependencies first.
    pause
    exit /b 1
)

".venv\Scripts\python.exe" main.py

