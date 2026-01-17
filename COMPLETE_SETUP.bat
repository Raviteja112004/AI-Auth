@echo off
REM Complete Setup Script - Sets up everything automatically
REM This script will:
REM 1. Create .env files
REM 2. Check database connection
REM 3. Run migrations (create tables)
REM 4. Run seeders (add default data)
REM 5. Optionally start all services

echo ========================================
echo AI Authentication Framework - Complete Setup
echo ========================================
echo.

REM Step 1: Check if .env files exist
if not exist "backend\.env" (
    echo [STEP 1/5] Creating .env files...
    echo.
    echo Please enter your PostgreSQL connection details:
    echo (Find these in pgAdmin: Right-click server -^> Properties -^> Connection tab)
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
    echo [OK] backend\.env created!
    
    echo Creating frontend\.env file...
    (
        echo # Frontend Environment Variables
        echo VITE_API_URL=http://localhost:3000/api
    ) > "frontend\.env"
    echo [OK] frontend\.env created!
    echo.
) else (
    echo [STEP 1/5] .env files already exist, skipping...
    echo.
)

REM Step 2: Check if node_modules exist
if not exist "backend\node_modules" (
    echo [STEP 2/5] Installing backend dependencies...
    cd backend
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install backend dependencies!
        pause
        exit /b 1
    )
    cd ..
    echo [OK] Backend dependencies installed!
    echo.
) else (
    echo [STEP 2/5] Backend dependencies already installed, skipping...
    echo.
)

REM Step 3: Check database connection
echo [STEP 3/5] Testing database connection...
cd backend
node -e "require('dotenv').config(); const { Sequelize } = require('sequelize'); const config = require('./config/database'); const env = process.env.NODE_ENV || 'development'; const dbConfig = config[env]; const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {host: dbConfig.host, port: dbConfig.port, dialect: dbConfig.dialect, logging: false}); sequelize.authenticate().then(() => {console.log('✅ Database connection successful!'); process.exit(0);}).catch(err => {console.error('❌ Database connection failed:', err.message); console.error(''); console.error('Please check:'); console.error('1. PostgreSQL service is running'); console.error('2. Database exists in pgAdmin: ' + dbConfig.database); console.error('3. Credentials in .env are correct'); process.exit(1);});"
if errorlevel 1 (
    echo.
    echo ERROR: Database connection failed!
    echo.
    echo Please ensure:
    echo 1. PostgreSQL service is running
    echo 2. Database '%db_name%' exists in pgAdmin
    echo 3. Credentials in backend\.env are correct
    echo.
    echo To create database in pgAdmin:
    echo - Right-click Databases -^> Create -^> Database
    echo - Name: auth_framework
    echo - Click Save
    echo.
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Database connection successful!
echo.

REM Step 4: Run migrations
echo [STEP 4/5] Running database migrations (creating tables)...
cd backend
call npx sequelize-cli db:migrate
if errorlevel 1 (
    echo ERROR: Migrations failed!
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Migrations completed! Tables created.
echo.

REM Step 5: Run seeders
echo [STEP 5/5] Running seeders (adding default data)...
cd backend
call npx sequelize-cli db:seed:all
if errorlevel 1 (
    echo ERROR: Seeders failed!
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Seeders completed! Default data added.
echo.

echo ========================================
echo ✅ SETUP COMPLETE!
echo ========================================
echo.
echo Database setup is complete! Your database now has:
echo - All tables created (users, roles, permissions, etc.)
echo - Default roles (ADMIN, MANAGER, USER, GUEST)
echo - Default permissions
echo - Admin user: admin@example.com / Admin123!@#
echo.
echo Next: Start your services
echo.
set /p start_services="Do you want to start all services now? (y/n): "
if /i "%start_services%"=="y" (
    echo.
    echo Starting all services...
    call START_ALL_SERVICES.bat
) else (
    echo.
    echo To start services later, run: START_ALL_SERVICES.bat
    echo.
    echo Or start manually:
    echo - Backend: cd backend ^&^& npm run dev
    echo - ML Service: cd ml-service ^&^& venv\Scripts\activate ^&^& uvicorn app.main:app --reload --port 8000
    echo - Frontend: cd frontend ^&^& npm run dev
    echo.
    pause
)

