# Quick Start Guide - pgAdmin Setup

## 🚀 5-Minute Setup

### Step 1: Connect to PostgreSQL in pgAdmin (1 minute)

1. Open **pgAdmin**
2. Expand **Servers** in left sidebar
3. If server exists, right-click → **Properties** → **Connection** tab
4. Note down:
   - Host: `localhost`
   - Port: `5432`
   - Username: `postgres`
   - Password: (your PostgreSQL password)

### Step 2: Create Database (1 minute)

1. In pgAdmin, right-click **Databases** → **Create** → **Database**
2. Name: `auth_framework`
3. Owner: `postgres`
4. Click **Save**

### Step 3: Create .env Files (1 minute)

**Option A: Use the script (Easiest)**
```powershell
.\CREATE_ENV_FILES.ps1
```

**Option B: Manual creation**

Create `backend\.env`:
```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=auth_framework
DB_USER=postgres
DB_PASSWORD=your_password_here
JWT_SECRET=auth_framework_jwt_secret_key_min_32_characters_long_for_security_12345
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=auth_framework_refresh_secret_key_min_32_characters_long_12345
JWT_REFRESH_EXPIRES_IN=7d
ML_SERVICE_URL=http://localhost:8000
LOG_LEVEL=info
```

Create `frontend\.env`:
```env
VITE_API_URL=http://localhost:3000/api
```

### Step 4: Run Migrations (1 minute)

```bash
cd backend
npm install
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

### Step 5: Start Backend (1 minute)

```bash
cd backend
npm run dev
```

You should see: `Database connection established` ✅

## ✅ Verify in pgAdmin

1. Refresh `auth_framework` database
2. Expand **Schemas** → **public** → **Tables**
3. You should see 7 tables:
   - users
   - roles
   - permissions
   - role_permissions
   - sessions
   - access_logs
   - mfa_tokens

## 🎯 Default Login

After seeding:
- **Email**: `admin@example.com`
- **Password**: `Admin123!@#`

## 📚 Full Guide

See `PGADMIN_SETUP_GUIDE.md` for detailed instructions and troubleshooting.

