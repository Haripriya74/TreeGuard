@echo off
title TREEGUARD - Launch System
echo =========================================================================
echo  TREEGUARD: Smart Tree Monitoring ^& Survival Tracking System
echo  Featuring: AI Plant Vision (55+ Species), Health Analysis ^& Google Lens QR
echo =========================================================================
echo 1. Starting Plant Vision AI Microservice (Port 5001)...
start "TreeGuard AI Service" /D "%~dp0\ai_service" cmd /k python app.py
timeout /t 3 /nobreak >nul

echo 2. Starting Backend (Spring Boot: 8080)...
start "TreeGuard Backend" /D "%~dp0\backend" cmd /k mvnw.cmd spring-boot:run
timeout /t 5 /nobreak >nul

echo 3. Starting Frontend (React Vite: 5173)...
start "TreeGuard Frontend" /D "%~dp0\frontend" cmd /k npm.cmd run dev

echo.
echo =========================================================================
echo All services launched!
echo - AI Plant Vision Service: http://localhost:5001/health
echo - Backend (Spring Boot):   http://localhost:8080
echo - Frontend (React Vite):   http://localhost:5173
echo =========================================================================