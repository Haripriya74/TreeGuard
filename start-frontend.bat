@echo off
title TreeGuard Frontend (React + Vite)
echo ===================================================
echo Starting TreeGuard Frontend on port 5173...
echo ===================================================
cd /d "%~dp0\frontend"
call npm.cmd run dev
pause