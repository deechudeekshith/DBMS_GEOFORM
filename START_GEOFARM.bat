@echo off
REM ============================================================================
REM GeoFarm Complete Startup Script
REM Starts database, backend, and frontend in one command
REM ============================================================================

echo.
echo ============================================================================
echo GeoFarm Complete Startup
echo ============================================================================
echo.

REM Step 1: Check and start Oracle database
echo [1/3] Checking Oracle database...
echo SELECT 'OK' FROM DUAL; | sqlplus -S GEOFARM/GeoFarm123@localhost:1521/ORCLPDB >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Database not responding - attempting to open...
    sqlplus "SYS/your_password@localhost:1521/ORCLPDB AS SYSDBA" @startup_db.sql
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to start database
        echo Please start Oracle manually first
        pause
        exit /b 1
    )
)
echo [OK] Database is running
echo.

REM Step 2: Start Backend
echo [2/3] Starting Backend (FastAPI on port 8000)...
cd backend\backend
start "GeoFarm Backend" cmd /k "uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
cd ..\..
timeout /t 3 /nobreak >nul
echo [OK] Backend starting...
echo.

REM Step 3: Start Frontend
echo [3/3] Starting Frontend (React on port 5173)...
cd frontend\geofarm-frontend
start "GeoFarm Frontend" cmd /k "npm run dev"
cd ..\..
timeout /t 3 /nobreak >nul
echo [OK] Frontend starting...
echo.

echo ============================================================================
echo GeoFarm is Starting!
echo ============================================================================
echo.
echo Access URLs:
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8000
echo   API Docs: http://localhost:8000/docs
echo.
echo The application will open in your browser in 10 seconds...
timeout /t 10 /nobreak
start http://localhost:5173
echo.
echo Press any key to stop all services and exit...
pause >nul

REM Cleanup on exit
taskkill /FI "WINDOWTITLE eq GeoFarm Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq GeoFarm Frontend*" /F >nul 2>&1
echo Services stopped.
