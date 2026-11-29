@echo off
title BIZSATATA Profit Machine - Starting...
color 0A

echo.
echo =====================================================
echo   BIZSATATA PROFIT MACHINE v2.0
echo   AUTONOMOUS BUSINESS - RUNS BY ITSELF
echo   START MAKING PROFIT AUTOMATICALLY
echo =====================================================
echo.
echo Starting your profit-generating business system...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found!
    echo Install Python 3.8+ from https://python.org/downloads
    pause
    exit /b 1
)

echo.
echo =====================================================
echo READY TO MAKE PROFIT AUTOMATICALLY!
echo =====================================================
echo.

REM Run the profit machine from the same directory
python main.py

pause