@echo off
REM Update PostgreSQL password to 11223344

echo ========================================
echo Updating PostgreSQL Password
echo ========================================
echo.

set PASSWORD=11223344

if not exist "backend\.env" (
    echo Creating backend\.env file with password %PASSWORD%...
    (
        echo # Node Environment
        echo NODE_ENV=development
        echo PORT=3000
        echo.
        echo # PostgreSQL Database Configuration
        echo DB_HOST=localhost
        echo DB_PORT=5432
        echo DB_NAME=auth_framework
        echo DB_USER=postgres
        echo DB_PASSWORD=%PASSWORD%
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
    echo ✅ Created backend\.env file
) else (
    echo Updating password in existing backend\.env file...
    powershell -Command "(Get-Content 'backend\.env') -replace '^DB_PASSWORD=.*', 'DB_PASSWORD=%PASSWORD%' | Set-Content 'backend\.env'"
    echo ✅ Updated DB_PASSWORD to %PASSWORD%
)

echo.
echo Verifying password is set correctly...
cd backend
node -e "require('dotenv').config(); const pwd = process.env.DB_PASSWORD; if (!pwd || pwd !== '11223344') { console.error('❌ ERROR: Password is not set correctly!'); console.error('Expected: 11223344'); console.error('Got:', pwd); process.exit(1); } else { console.log('✅ Password is set correctly:', pwd); console.log('✅ Password type:', typeof pwd); process.exit(0); }"

if errorlevel 1 (
    echo.
    echo ❌ Password verification failed!
    cd ..
    pause
    exit /b 1
)

cd ..
echo.
echo Testing database connection with password 11223344...
cd backend
node -e "require('dotenv').config(); const { Sequelize } = require('sequelize'); const config = require('./config/database'); const env = process.env.NODE_ENV || 'development'; const dbConfig = config[env]; const password = String(dbConfig.password || ''); console.log('Connecting to:'); console.log('  Host:', dbConfig.host); console.log('  Port:', dbConfig.port); console.log('  Database:', dbConfig.database); console.log('  User:', dbConfig.username); console.log('  Password:', password ? '***' + password.slice(-2) : 'EMPTY'); const sequelize = new Sequelize(dbConfig.database, dbConfig.username, password, {host: dbConfig.host, port: dbConfig.port, dialect: dbConfig.dialect, logging: false}); sequelize.authenticate().then(() => {console.log('✅ Database connection successful!'); process.exit(0);}).catch(err => {console.error('❌ Database connection failed:', err.message); console.error(''); console.error('Please verify:'); console.error('1. PostgreSQL service is running'); console.error('2. Database exists:', dbConfig.database); console.error('3. Password 11223344 is correct for user:', dbConfig.username); process.exit(1);});"

if errorlevel 1 (
    echo.
    echo ⚠️  Connection test failed!
    echo.
    echo Please verify:
    echo 1. PostgreSQL service is running
    echo 2. Database 'auth_framework' exists in pgAdmin
    echo 3. Password '11223344' is correct for PostgreSQL user 'postgres'
    echo.
    echo To update PostgreSQL password in pgAdmin:
    echo - Right-click server -^> Properties -^> Connection tab
    echo - Or use: ALTER USER postgres WITH PASSWORD '11223344';
    echo.
    cd ..
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================
echo ✅ Password Updated Successfully!
echo ========================================
echo.
echo Password has been set to: 11223344
echo Database connection test: PASSED
echo.
echo You can now start your backend server:
echo   cd backend ^&^& npm run dev
echo.
pause

