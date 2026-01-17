@echo off
REM Verify .env file configuration and password

echo ========================================
echo Verifying .env Configuration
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

echo Checking DB_PASSWORD in .env file...
findstr /C:"DB_PASSWORD" "backend\.env" >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: DB_PASSWORD line not found in .env file!
    echo.
    echo Please add: DB_PASSWORD=your_password
    echo.
    pause
    exit /b 1
)

echo Reading password value...
for /f "tokens=2 delims==" %%a in ('findstr /C:"DB_PASSWORD=" "backend\.env"') do (
    set "password=%%a"
)

if "%password%"=="" (
    echo ❌ ERROR: DB_PASSWORD is EMPTY!
    echo.
    echo The password value after DB_PASSWORD= is empty.
    echo Please run FIX_ENV_PASSWORD.bat to set your password.
    echo.
    pause
    exit /b 1
)

if "%password%"=="your_postgres_password_here" (
    echo ❌ ERROR: DB_PASSWORD is still set to placeholder!
    echo.
    echo Please run FIX_ENV_PASSWORD.bat to set your actual password.
    echo.
    pause
    exit /b 1
)

echo ✅ Password found in .env file (length: %password:~0,1%...)
echo.

echo Testing if Node.js can read the password...
cd backend
node -e "require('dotenv').config(); const pwd = process.env.DB_PASSWORD; console.log('Password type:', typeof pwd); console.log('Password length:', pwd ? pwd.length : 0); console.log('Password value:', pwd ? '***' + pwd.slice(-2) : 'EMPTY'); if (!pwd || pwd === '' || pwd === 'your_postgres_password_here') { console.error('ERROR: Password is empty or placeholder!'); process.exit(1); } else { console.log('✅ Password is set correctly'); process.exit(0); }"

if errorlevel 1 (
    echo.
    echo ❌ Node.js cannot read the password correctly!
    echo.
    echo Please check your .env file format:
    echo - No spaces around the = sign
    echo - No quotes around the password value
    echo - Password is on a single line
    echo.
    echo Example: DB_PASSWORD=mypassword123
    echo.
    cd ..
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================
echo ✅ .env File Verification Complete
echo ========================================
echo.
echo Your .env file looks correct.
echo Try restarting your backend server now.
echo.
pause

