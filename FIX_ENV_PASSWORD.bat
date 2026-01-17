@echo off
REM Fix .env file password issue
REM This script helps you fix the database password in your .env file

echo ========================================
echo Fix Database Password in .env File
echo ========================================
echo.

if not exist "backend\.env" (
    echo ERROR: backend\.env file not found!
    echo.
    echo Please run COMPLETE_SETUP.bat first to create the .env file.
    echo.
    pause
    exit /b 1
)

echo Current .env file found.
echo.
echo The error "client password must be a string" means your DB_PASSWORD is empty or not set correctly.
echo.

set /p db_password="Enter your PostgreSQL password: "
if "%db_password%"=="" (
    echo ERROR: Password cannot be empty!
    pause
    exit /b 1
)

echo.
echo Updating backend\.env file...

REM Read current .env and replace DB_PASSWORD line
powershell -Command "(Get-Content 'backend\.env') -replace '^DB_PASSWORD=.*', 'DB_PASSWORD=%db_password%' | Set-Content 'backend\.env'"

echo [OK] Password updated in backend\.env
echo.
echo Testing database connection...

cd backend
node -e "require('dotenv').config(); const { Sequelize } = require('sequelize'); const config = require('./config/database'); const env = process.env.NODE_ENV || 'development'; const dbConfig = config[env]; if (!dbConfig.password || dbConfig.password === '') { console.error('ERROR: DB_PASSWORD is still empty in .env file!'); process.exit(1); } const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {host: dbConfig.host, port: dbConfig.port, dialect: dbConfig.dialect, logging: false}); sequelize.authenticate().then(() => {console.log('✅ Database connection successful!'); process.exit(0);}).catch(err => {console.error('❌ Database connection failed:', err.message); process.exit(1);});"

if errorlevel 1 (
    echo.
    echo Connection test failed. Please check:
    echo 1. PostgreSQL service is running
    echo 2. Database 'auth_framework' exists in pgAdmin
    echo 3. Password is correct
    cd ..
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================
echo ✅ Password Fixed!
echo ========================================
echo.
echo You can now start your backend server.
echo Run: cd backend ^&^& npm run dev
echo.
pause

