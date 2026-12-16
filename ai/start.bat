@echo off
title RepairFlow AI Service (Port 8000)
cd /d "%~dp0"

echo ===================================================
echo   RepairFlow AI Service (qwen2.5:1.5b)
echo   Endpoint: http://localhost:8000
echo ===================================================
echo.

python main.py

