@echo off
echo ========================================
echo AI Auth Framework - Setup Checker
echo ========================================
echo.

echo Checking Prerequisites...
echo.

REM Check Node.js
where node >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Node.js installed
    node --version
) else (
    echo [FAIL] Node.js not found - Please install Node.js 18+
)

echo.

REM Check Python
where python >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Python installed
    python --version
) else (
    echo [FAIL] Python not found - Please install Python 3.9+
)

echo.

REM Check PostgreSQL
where psql >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] PostgreSQL installed
    psql --version
) else (
    echo [FAIL] PostgreSQL not found - Please install PostgreSQL 14+
)

echo.
echo ========================================
echo Checking Project Setup...
echo ========================================
echo.

REM Check backend .env
if exist "backend\.env" (
    echo [OK] Backend .env file exists
) else (
    echo [WARN] Backend .env file missing - Create it with database credentials
)

REM Check backend node_modules
if exist "backend\node_modules" (
    echo [OK] Backend dependencies installed
) else (
    echo [WARN] Backend dependencies not installed - Run: cd backend && npm install
)

REM Check frontend node_modules
if exist "frontend\node_modules" (
    echo [OK] Frontend dependencies installed
) else (
    echo [WARN] Frontend dependencies not installed - Run: cd frontend && npm install
)

REM Check ML service venv
if exist "ml-service\venv" (
    echo [OK] ML service virtual environment exists
) else (
    echo [WARN] ML service venv missing - Run: cd ml-service && python -m venv venv
)

REM Check ML model
if exist "ml-service\models\risk_model.pkl" (
    echo [OK] ML model trained
) else (
    echo [WARN] ML model not trained - Run: python -m app.training.train_model
)

echo.
echo ========================================
echo Setup Check Complete
echo ========================================
echo.
echo Review any warnings above and fix them before running the application.
echo.
pause

