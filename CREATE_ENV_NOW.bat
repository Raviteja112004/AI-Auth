@echo off
REM Create .env file immediately with password prompt

echo ========================================
echo Create .env File - Quick Setup
echo ========================================
echo.

if exist "backend\.env" (
    echo WARNING: backend\.env already exists!
    echo.
    type "backend\.env" | findstr "DB_PASSWORD"
    echo.
    set /p overwrite="Do you want to overwrite it? (y/n): "
    if /i not "%overwrite%"=="y" (
        echo Cancelled. Using existing .env file.
        echo.
        goto :verify
    )
)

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

echo.
echo ⚠️  IMPORTANT: Enter your PostgreSQL password
echo (This is the password you use to connect in pgAdmin)
echo.
set /p db_password="Database Password: "
if "%db_password%"=="" (
    echo.
    echo ❌ ERROR: Password cannot be empty!
    echo.
    echo PostgreSQL requires a password. If you don't have one set:
    echo 1. Open pgAdmin
    echo 2. Right-click your server -^> Properties -^> Connection tab
    echo 3. Check if password is saved there
    echo 4. Or reset password (see PGADMIN_SETUP_GUIDE.md)
    echo.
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

echo ✅ backend\.env created!
echo.

:verify
echo Verifying password is set correctly...
cd backend
node -e "require('dotenv').config(); const pwd = process.env.DB_PASSWORD; if (!pwd || pwd === '' || pwd === 'your_postgres_password_here') { console.error('❌ ERROR: Password is empty or not set!'); console.error('Please check your .env file.'); process.exit(1); } else { console.log('✅ Password is set (length: ' + pwd.length + ' characters)'); console.log('✅ Password type:', typeof pwd); process.exit(0); }"

if errorlevel 1 (
    echo.
    echo ❌ Password verification failed!
    echo Please check your .env file manually.
    cd ..
    pause
    exit /b 1
)

cd ..
echo.
echo Testing database connection...
cd backend
node -e "require('dotenv').config(); const { Sequelize } = require('sequelize'); const config = require('./config/database'); const env = process.env.NODE_ENV || 'development'; const dbConfig = config[env]; const password = String(dbConfig.password || ''); console.log('Connecting with:'); console.log('  Host:', dbConfig.host); console.log('  Port:', dbConfig.port); console.log('  Database:', dbConfig.database); console.log('  User:', dbConfig.username); console.log('  Password:', password ? '***' + password.slice(-2) : 'EMPTY'); const sequelize = new Sequelize(dbConfig.database, dbConfig.username, password, {host: dbConfig.host, port: dbConfig.port, dialect: dbConfig.dialect, logging: false}); sequelize.authenticate().then(() => {console.log('✅ Database connection successful!'); process.exit(0);}).catch(err => {console.error('❌ Database connection failed:', err.message); console.error(''); console.error('Please check:'); console.error('1. PostgreSQL service is running'); console.error('2. Database exists in pgAdmin:', dbConfig.database); console.error('3. Password is correct'); process.exit(1);});"

if errorlevel 1 (
    echo.
    echo ❌ Connection test failed!
    echo.
    echo Please verify:
    echo 1. PostgreSQL service is running
    echo 2. Database '%db_name%' exists in pgAdmin
    echo 3. Password is correct
    echo.
    cd ..
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================
echo ✅ Setup Complete!
echo ========================================
echo.
echo Your .env file is created and database connection works!
echo.
echo You can now start your backend server:
echo   cd backend ^&^& npm run dev
echo.
echo Or start all services:
echo   START_ALL_SERVICES.bat
echo.
pause

