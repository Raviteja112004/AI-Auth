# Create .env files for local PostgreSQL development
# This PowerShell script helps you create .env files based on your PostgreSQL setup

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Create .env Files for PostgreSQL Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$backendEnvPath = Join-Path $PSScriptRoot "backend\.env"
$frontendEnvPath = Join-Path $PSScriptRoot "frontend\.env"

# Check if backend .env exists
$overwriteBackend = $false
if (Test-Path $backendEnvPath) {
    Write-Host "⚠️  backend\.env already exists!" -ForegroundColor Yellow
    $response = Read-Host "Do you want to overwrite it? (y/n)"
    if ($response -eq "y") {
        $overwriteBackend = $true
    } else {
        Write-Host "Skipping backend .env creation." -ForegroundColor Yellow
    }
} else {
    $overwriteBackend = $true
}

# Check if frontend .env exists
$overwriteFrontend = $false
if (Test-Path $frontendEnvPath) {
    Write-Host "⚠️  frontend\.env already exists!" -ForegroundColor Yellow
    $response = Read-Host "Do you want to overwrite it? (y/n)"
    if ($response -eq "y") {
        $overwriteFrontend = $true
    } else {
        Write-Host "Skipping frontend .env creation." -ForegroundColor Yellow
    }
} else {
    $overwriteFrontend = $true
}

Write-Host ""
Write-Host "Please enter your PostgreSQL connection details:" -ForegroundColor Green
Write-Host "(You can find these in pgAdmin: Right-click server → Properties → Connection tab)" -ForegroundColor Gray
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

if ([string]::IsNullOrWhiteSpace($dbPasswordPlain)) {
    Write-Host "ERROR: Database password is required!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Creating .env files..." -ForegroundColor Green

# Create backend .env
if ($overwriteBackend) {
    $backendContent = @"
# Node Environment
NODE_ENV=development
PORT=3000

# PostgreSQL Database Configuration
DB_HOST=$dbHost
DB_PORT=$dbPort
DB_NAME=$dbName
DB_USER=$dbUser
DB_PASSWORD=$dbPasswordPlain

# JWT Secrets (IMPORTANT: Change these in production!)
JWT_SECRET=auth_framework_jwt_secret_key_min_32_characters_long_for_security_12345
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=auth_framework_refresh_secret_key_min_32_characters_long_12345
JWT_REFRESH_EXPIRES_IN=7d

# ML Service URL
ML_SERVICE_URL=http://localhost:8000

# Logging
LOG_LEVEL=info
"@
    
    try {
        $backendContent | Out-File -FilePath $backendEnvPath -Encoding utf8 -NoNewline
        Write-Host "✅ backend\.env created successfully!" -ForegroundColor Green
    } catch {
        Write-Host "❌ Error creating backend\.env: $_" -ForegroundColor Red
    }
} else {
    Write-Host "⏭️  Skipping backend\.env (already exists)" -ForegroundColor Yellow
}

# Create frontend .env
if ($overwriteFrontend) {
    $frontendContent = @"
# Frontend Environment Variables
VITE_API_URL=http://localhost:3000/api
"@
    
    try {
        $frontendContent | Out-File -FilePath $frontendEnvPath -Encoding utf8 -NoNewline
        Write-Host "✅ frontend\.env created successfully!" -ForegroundColor Green
    } catch {
        Write-Host "❌ Error creating frontend\.env: $_" -ForegroundColor Red
    }
} else {
    Write-Host "⏭️  Skipping frontend\.env (already exists)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Verify PostgreSQL service is running" -ForegroundColor White
Write-Host "2. Create database in pgAdmin: auth_framework" -ForegroundColor White
Write-Host "3. Run migrations: cd backend && npx sequelize-cli db:migrate" -ForegroundColor White
Write-Host "4. Seed data: cd backend && npx sequelize-cli db:seed:all" -ForegroundColor White
Write-Host "5. Start backend: cd backend && npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "See PGADMIN_SETUP_GUIDE.md for detailed instructions." -ForegroundColor Gray
Write-Host ""

