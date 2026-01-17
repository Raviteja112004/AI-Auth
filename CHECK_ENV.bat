@echo off
REM Check .env file configuration
REM This script checks if your .env file is configured correctly

echo ========================================
echo Checking .env Configuration
echo ========================================
echo.

if not exist "backend\.env" (
    echo ❌ ERROR: backend\.env file not found!
    echo.
    echo Please run COMPLETE_SETUP.bat or CREATE_ENV_FILES.bat first.
    echo.
    pause
    exit /b 1
)

echo ✅ backend\.env file exists
echo.

REM Check if password is set
findstr /C:"DB_PASSWORD=" "backend\.env" >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: DB_PASSWORD not found in .env file!
    echo.
    echo Please add DB_PASSWORD=your_password to backend\.env
    echo.
    pause
    exit /b 1
)

echo Checking password value...
for /f "tokens=2 delims==" %%a in ('findstr /C:"DB_PASSWORD=" "backend\.env"') do set password=%%a

if "%password%"=="" (
    echo ❌ ERROR: DB_PASSWORD is empty!
    echo.
    echo Please run FIX_ENV_PASSWORD.bat to set your password.
    echo.
    pause
    exit /b 1
)

if "%password%"=="your_postgres_password_here" (
    echo ❌ ERROR: DB_PASSWORD is still set to placeholder value!
    echo.
    echo Please run FIX_ENV_PASSWORD.bat to set your actual password.
    echo.
    pause
    exit /b 1
)

echo ✅ DB_PASSWORD is set
echo.

echo Testing database connection...
cd backend
node -e "require('dotenv').config(); console.log('DB_PASSWORD length:', process.env.DB_PASSWORD ? process.env.DB_PASSWORD.length : 0); const { Sequelize } = require('sequelize'); const config = require('./config/database'); const env = process.env.NODE_ENV || 'development'; const dbConfig = config[env]; console.log('Password type:', typeof dbConfig.password); console.log('Password value:', dbConfig.password ? '***' + dbConfig.password.slice(-2) : 'EMPTY'); const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {host: dbConfig.host, port: dbConfig.port, dialect: dbConfig.dialect, logging: false}); sequelize.authenticate().then(() => {console.log('✅ Database connection successful!'); process.exit(0);}).catch(err => {console.error('❌ Database connection failed:', err.message); process.exit(1);});"

if errorlevel 1 (
    echo.
    echo ❌ Connection test failed!
    echo.
    echo Please check:
    echo 1. PostgreSQL service is running
    echo 2. Database 'auth_framework' exists in pgAdmin
    echo 3. Password is correct
    echo.
    echo Run FIX_ENV_PASSWORD.bat to update your password.
    cd ..
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================
echo ✅ All Checks Passed!
echo ========================================
echo.
echo Your .env file is configured correctly.
echo You can now start your backend server.
echo.
pause

