@echo off
title TreeGuard Plant Vision AI Service (Port 5001)
echo ===================================================
echo Starting TreeGuard Plant Vision AI Service on port 5001...
echo ===================================================
cd /d "%~dp0\ai_service"
python app.py
pause
