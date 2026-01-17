@echo off
echo ========================================
echo Starting AI Auth Framework Services
echo ========================================
echo.

REM Check if backend .env exists
if not exist "backend\.env" (
    echo ERROR: backend\.env file not found!
    echo.
    echo Please run COMPLETE_SETUP.bat first to set up your project.
    echo.
    pause
    exit /b 1
)

REM Check if node_modules exist
if not exist "backend\node_modules" (
    echo WARNING: Backend dependencies not installed!
    echo Installing now...
    cd backend
    call npm install
    cd ..
    echo.
)

if not exist "frontend\node_modules" (
    echo WARNING: Frontend dependencies not installed!
    echo Installing now...
    cd frontend
    call npm install
    cd ..
    echo.
)

echo [1/3] Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 3 /nobreak >nul

echo [2/3] Starting ML Service...
if exist "ml-service\venv\Scripts\activate.bat" (
    start "ML Service" cmd /k "cd /d %~dp0ml-service && venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"
) else (
    echo WARNING: ML Service virtual environment not found!
    echo Please set up ML service first: cd ml-service ^&^& python -m venv venv ^&^& venv\Scripts\activate ^&^& pip install -r requirements.txt
    echo.
)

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
echo Default Login:
echo Email: admin@example.com
echo Password: Admin123!@#
echo.
echo Press any key to exit this window (services will continue running)
pause >nul

