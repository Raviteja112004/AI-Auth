@echo off
echo ========================================
echo Starting AI Auth Framework
echo ========================================
echo.

REM Check if services are already running
netstat -an | findstr ":3000" >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARN] Port 3000 is already in use. Backend may already be running.
)

netstat -an | findstr ":8000" >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARN] Port 8000 is already in use. ML Service may already be running.
)

netstat -an | findstr ":5173" >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARN] Port 5173 is already in use. Frontend may already be running.
)

echo.
echo Starting services in separate windows...
echo.

start "Backend Server - Port 3000" cmd /k "cd /d %~dp0backend && echo [Backend] Starting on port 3000... && npm run dev"

timeout /t 3 /nobreak >nul

start "ML Service - Port 8000" cmd /k "cd /d %~dp0ml-service && echo [ML Service] Starting on port 8000... && call venv\Scripts\activate.bat && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

timeout /t 3 /nobreak >nul

start "Frontend Server - Port 5173" cmd /k "cd /d %~dp0frontend && echo [Frontend] Starting on port 5173... && npm run dev"

echo.
echo ========================================
echo Services Starting...
echo ========================================
echo.
echo Three windows have opened - one for each service.
echo Wait 10-15 seconds for all services to start.
echo.
echo Then access:
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:3000/health
echo   ML Service: http://localhost:8000/health
echo.
echo Default Login:
echo   Email: admin@example.com
echo   Password: Admin123!@#
echo.
echo Press any key to open the frontend in your browser...
pause >nul

start http://localhost:5173

echo.
echo Frontend opened in browser!
echo.
echo To stop services, close the respective windows or press Ctrl+C in each.
echo.
