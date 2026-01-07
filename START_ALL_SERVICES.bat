@echo off
echo ========================================
echo Starting AI Auth Framework Services
echo ========================================
echo.

echo [1/3] Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 3 /nobreak >nul

echo [2/3] Starting ML Service...
start "ML Service" cmd /k "cd /d %~dp0ml-service && venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"

timeout /t 3 /nobreak >nul

echo [3/3] Starting Frontend Server...
start "Frontend Server" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================
echo All services are starting...
echo ========================================
echo.
echo Backend:  http://localhost:3000
echo ML Service: http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit this window (services will continue running)
pause >nul

