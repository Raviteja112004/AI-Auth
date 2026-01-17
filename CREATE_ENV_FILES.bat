@echo off
REM Create .env files for local PostgreSQL development
REM This script helps you create .env files based on your PostgreSQL setup

echo ========================================
echo Create .env Files for PostgreSQL Setup
echo ========================================
echo.

REM Check if backend .env exists
if exist "backend\.env" (
    echo WARNING: backend\.env already exists!
    set /p overwrite_backend="Do you want to overwrite it? (y/n): "
    if /i not "%overwrite_backend%"=="y" (
        echo Skipping backend .env creation.
        set skip_backend=1
    )
)

REM Check if frontend .env exists
if exist "frontend\.env" (
    echo WARNING: frontend\.env already exists!
    set /p overwrite_frontend="Do you want to overwrite it? (y/n): "
    if /i not "%overwrite_frontend%"=="y" (
        echo Skipping frontend .env creation.
        set skip_frontend=1
    )
)

echo.
echo Please enter your PostgreSQL connection details:
echo (You can find these in pgAdmin: Right-click server -^> Properties -^> Connection tab)
echo.

set /p db_host="Database Host [localhost]: "
if "%db_host%"=="" set db_host=localhost

set /p db_port="Database Port [5432]: "
if "%db_port%"=="" set db_port=5432

set /p db_name="Database Name [auth_framework]: "
if "%db_name%"=="" set db_name=auth_framework

set /p db_user="Database User [postgres]: "
if "%db_user%"=="" set db_user=postgres

set /p db_password="Database Password: "
if "%db_password%"=="" (
    echo ERROR: Database password is required!
    pause
    exit /b 1
)

echo.
echo Creating backend\.env file...

if not defined skip_backend (
    (
        echo # Node Environment
        echo NODE_ENV=development
        echo PORT=3000
        echo.
        echo # PostgreSQL Database Configuration
        echo DB_HOST=%db_host%
        echo DB_PORT=%db_port%
        echo DB_NAME=%db_name%
        echo DB_USER=%db_user%
        echo DB_PASSWORD=%db_password%
        echo.
        echo # JWT Secrets ^(IMPORTANT: Change these in production!^)
        echo JWT_SECRET=auth_framework_jwt_secret_key_min_32_characters_long_for_security_12345
        echo JWT_EXPIRES_IN=15m
        echo JWT_REFRESH_SECRET=auth_framework_refresh_secret_key_min_32_characters_long_12345
        echo JWT_REFRESH_EXPIRES_IN=7d
        echo.
        echo # ML Service URL
        echo ML_SERVICE_URL=http://localhost:8000
        echo.
        echo # Logging
        echo LOG_LEVEL=info
    ) > "backend\.env"
    echo [OK] backend\.env created successfully!
) else (
    echo [SKIP] backend\.env already exists, skipping...
)

echo.
echo Creating frontend\.env file...

if not defined skip_frontend (
    (
        echo # Frontend Environment Variables
        echo VITE_API_URL=http://localhost:3000/api
    ) > "frontend\.env"
    echo [OK] frontend\.env created successfully!
) else (
    echo [SKIP] frontend\.env already exists, skipping...
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Verify PostgreSQL service is running
echo 2. Create database in pgAdmin: auth_framework
echo 3. Run migrations: cd backend ^&^& npx sequelize-cli db:migrate
echo 4. Seed data: cd backend ^&^& npx sequelize-cli db:seed:all
echo 5. Start backend: cd backend ^&^& npm run dev
echo.
echo See PGADMIN_SETUP_GUIDE.md for detailed instructions.
echo.
pause

