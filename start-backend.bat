@echo off
title TreeGuard Backend (Spring Boot)
echo ===================================================
echo Starting TreeGuard Backend on port 8080...
echo ===================================================
cd /d "%~dp0\backend"
call mvnw.cmd spring-boot:run
pause