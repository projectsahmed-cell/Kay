@echo off
title ROVER VISION OS - Offline Launcher
cd /d "%~dp0"
echo ======================================================
echo   ROVER VISION OS - Starting 100%% Offline Dashboard
echo   Keep this window open while driving the Rover!
echo ======================================================
echo.
start /b cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:8000"
where python >nul 2>nul && (python -m http.server 8000 & goto :eof)
where py >nul 2>nul && (py -m http.server 8000 & goto :eof)
powershell -ExecutionPolicy Bypass -File "%~dp0local_server.ps1"
pause
