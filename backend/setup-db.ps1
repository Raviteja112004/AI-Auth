# PostgreSQL Database Setup Script for Windows PowerShell
# This script helps you set up PostgreSQL connection for the project

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PostgreSQL Database Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env file exists
$envPath = Join-Path $PSScriptRoot ".env"
if (Test-Path $envPath) {
    Write-Host "⚠️  .env file already exists!" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/n)"
    if ($overwrite -ne "y") {
        Write-Host "Setup cancelled." -ForegroundColor Yellow
        exit
    }
}

# Get PostgreSQL credentials
Write-Host "Please enter your PostgreSQL configuration:" -ForegroundColor Green
Write-Host ""

$dbHost = Read-Host "Database Host [localhost]"
if ([string]::IsNullOrWhiteSpace($dbHost)) { $dbHost = "localhost" }

$dbPort = Read-Host "Database Port [5432]"
if ([string]::IsNullOrWhiteSpace($dbPort)) { $dbPort = "5432" }

$dbName = Read-Host "Database Name [auth_framework]"
if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = "auth_framework" }

$dbUser = Read-Host "Database User [postgres]"
if ([string]::IsNullOrWhiteSpace($dbUser)) { $dbUser = "postgres" }

$dbPassword = Read-Host "Database Password" -AsSecureString
$dbPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword)
)

Write-Host ""
Write-Host "Generating JWT secrets..." -ForegroundColor Green
$jwtSecret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | ForEach-Object {[char]$_})
$jwtRefreshSecret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 64 | ForEach-Object {[char]$_})

# Create .env file content
$envContent = @"
# Node Environment
NODE_ENV=development
PORT=3000

# PostgreSQL Database Configuration
DB_HOST=$dbHost
DB_PORT=$dbPort
DB_NAME=$dbName
DB_USER=$dbUser
DB_PASSWORD=$dbPasswordPlain

# JWT Secrets (Generated automatically)
JWT_SECRET=$jwtSecret
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=$jwtRefreshSecret
JWT_REFRESH_EXPIRES_IN=7d

# ML Service URL
ML_SERVICE_URL=http://localhost:8000

# Logging
LOG_LEVEL=info
"@

# Write .env file
try {
    $envContent | Out-File -FilePath $envPath -Encoding utf8 -NoNewline
    Write-Host "✅ .env file created successfully!" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "❌ Error creating .env file: $_" -ForegroundColor Red
    exit 1
}

# Test database connection
Write-Host "Testing database connection..." -ForegroundColor Green
Write-Host ""

$testScript = @"
require('dotenv').config();
const { Sequelize } = require('sequelize');
const config = require('./config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: false
  }
);

sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connection successful!');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    console.error('');
    console.error('Please check:');
    console.error('1. PostgreSQL service is running');
    console.error('2. Database exists: $dbName');
    console.error('3. Credentials are correct');
    process.exit(1);
  });
"@

$testScriptPath = Join-Path $PSScriptRoot "test-db-connection.js"
$testScript | Out-File -FilePath $testScriptPath -Encoding utf8

try {
    Push-Location $PSScriptRoot
    node test-db-connection.js
    $connectionSuccess = $LASTEXITCODE -eq 0
    Remove-Item $testScriptPath -ErrorAction SilentlyContinue
    Pop-Location
    
    if ($connectionSuccess) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "✅ Setup Complete!" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "1. Run migrations: npx sequelize-cli db:migrate" -ForegroundColor White
        Write-Host "2. Seed data: npx sequelize-cli db:seed:all" -ForegroundColor White
        Write-Host "3. Start server: npm run dev" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host ""
        Write-Host "⚠️  Database connection failed. Please check your PostgreSQL setup." -ForegroundColor Yellow
        Write-Host "See POSTGRESQL_SETUP.md for troubleshooting help." -ForegroundColor Yellow
        Write-Host ""
    }
} catch {
    Write-Host ""
    Write-Host "⚠️  Could not test database connection. Please verify manually." -ForegroundColor Yellow
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host ""
    Remove-Item $testScriptPath -ErrorAction SilentlyContinue
}

