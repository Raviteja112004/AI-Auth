# ✅ Local PostgreSQL Setup - Complete Guide

## 📋 What Has Been Set Up

### ✅ Configuration Files Updated
- `backend/config/database.js` - Fixed bug, added connection pooling
- `backend/src/models/index.js` - Added pool configuration support

### ✅ Documentation Created
- `PGADMIN_SETUP_GUIDE.md` - Complete pgAdmin setup guide
- `QUICK_START_PGADMIN.md` - 5-minute quick start guide
- `POSTGRESQL_SETUP.md` - General PostgreSQL setup guide
- `DATABASE_CONNECTION_CHANGES.md` - Technical changes summary

### ✅ Setup Scripts Created
- `CREATE_ENV_FILES.bat` - Windows batch script to create .env files
- `CREATE_ENV_FILES.ps1` - PowerShell script to create .env files
- `SETUP_DATABASE.sql` - SQL script for pgAdmin

### ✅ Template Files
- `backend/.env.example` - Template for backend environment variables
- `frontend/.env.example` - Template for frontend environment variables

## 🚀 Quick Start (Using pgAdmin)

### Method 1: Automated Setup (Recommended)

1. **Create .env files using script:**
   ```powershell
   .\CREATE_ENV_FILES.ps1
   ```
   Or double-click `CREATE_ENV_FILES.bat`

2. **Open pgAdmin and create database:**
   - Right-click **Databases** → **Create** → **Database**
   - Name: `auth_framework`
   - Click **Save**

3. **Run migrations:**
   ```bash
   cd backend
   npx sequelize-cli db:migrate
   npx sequelize-cli db:seed:all
   ```

4. **Start backend:**
   ```bash
   cd backend
   npm run dev
   ```

### Method 2: Manual Setup

Follow the detailed guide in `PGADMIN_SETUP_GUIDE.md`

## 📝 Step-by-Step Instructions

### Step 1: Connect to PostgreSQL in pgAdmin

1. Open **pgAdmin**
2. In left sidebar, expand **Servers**
3. Right-click your server → **Properties** → **Connection** tab
4. Note these details:
   - **Host**: `localhost` (or `127.0.0.1`)
   - **Port**: `5432`
   - **Username**: `postgres`
   - **Password**: Your PostgreSQL password

### Step 2: Create Database

1. Right-click **Databases** → **Create** → **Database**
2. **General** tab:
   - **Database**: `auth_framework`
   - **Owner**: `postgres`
3. **Definition** tab:
   - **Encoding**: `UTF8`
   - **Template**: `template0`
4. Click **Save**

### Step 3: Create .env Files

**Option A: Use Script (Easiest)**
```powershell
.\CREATE_ENV_FILES.ps1
```

**Option B: Manual Creation**

Create `backend\.env`:
```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=auth_framework
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here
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

**⚠️ IMPORTANT**: Replace `your_postgres_password_here` with your actual PostgreSQL password!

### Step 4: Run Database Migrations

```bash
cd backend
npm install  # If not already done
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

### Step 5: Verify in pgAdmin

1. Refresh `auth_framework` database
2. Expand **Schemas** → **public** → **Tables**
3. You should see 7 tables:
   - `users`
   - `roles`
   - `permissions`
   - `role_permissions`
   - `sessions`
   - `access_logs`
   - `mfa_tokens`

### Step 6: Test Connection

```bash
cd backend
npm run dev
```

Expected output:
```
Database connection established
Server running on port 3000
Environment: development
```

## 🔍 Finding Your PostgreSQL Password

### Method 1: Check pgAdmin
- Right-click server → **Properties** → **Connection** tab
- If password is saved, it shows as dots (••••)

### Method 2: Test Connection
```bash
psql -U postgres -d postgres
```
If it connects, your password is correct (or not set)

### Method 3: Reset Password
See `PGADMIN_SETUP_GUIDE.md` for detailed password reset instructions

## ✅ Verification Checklist

- [ ] PostgreSQL service is running
- [ ] Connected to PostgreSQL server in pgAdmin
- [ ] Database `auth_framework` created in pgAdmin
- [ ] `.env` file created in `backend/` folder
- [ ] `.env` file created in `frontend/` folder (optional)
- [ ] `DB_PASSWORD` set correctly in `backend/.env`
- [ ] Migrations run successfully (`npx sequelize-cli db:migrate`)
- [ ] Seeders run successfully (`npx sequelize-cli db:seed:all`)
- [ ] Tables visible in pgAdmin (7 tables)
- [ ] Backend server starts without errors
- [ ] Database connection message appears in logs

## 🐛 Common Issues & Solutions

### Issue: "password authentication failed"
**Solution:**
1. Verify password in `.env` matches your PostgreSQL password
2. Test connection in pgAdmin first
3. Try: `psql -U postgres -d auth_framework`

### Issue: "database does not exist"
**Solution:**
1. Create database in pgAdmin (see Step 2)
2. Verify database name in `.env` is exactly: `auth_framework`

### Issue: "connection refused"
**Solution:**
1. Check PostgreSQL service is running (Services app)
2. Verify port 5432 is not blocked
3. Check `DB_HOST` in `.env` is `localhost`

### Issue: "relation does not exist"
**Solution:**
1. Run migrations: `npx sequelize-cli db:migrate`
2. Verify tables exist in pgAdmin

## 📊 Database Structure

After migrations, you'll have:

- **users** - User accounts and authentication
- **roles** - Role definitions (ADMIN, MANAGER, USER, GUEST)
- **permissions** - Permission definitions
- **role_permissions** - Role-permission mappings
- **sessions** - JWT session management
- **access_logs** - All access decisions and context
- **mfa_tokens** - Multi-factor authentication tokens

## 🎯 Default Admin User

After running seeders:
- **Email**: `admin@example.com`
- **Password**: `Admin123!@#`
- **Role**: ADMIN

## 📚 Additional Resources

- **pgAdmin Guide**: `PGADMIN_SETUP_GUIDE.md` - Complete pgAdmin setup
- **Quick Start**: `QUICK_START_PGADMIN.md` - 5-minute setup
- **General Setup**: `POSTGRESQL_SETUP.md` - General PostgreSQL guide
- **Technical Details**: `DATABASE_CONNECTION_CHANGES.md` - What changed

## 🚀 Next Steps

After successful setup:

1. ✅ Database connected via pgAdmin
2. ✅ `.env` files created
3. ✅ Migrations run
4. ✅ Seeders run
5. 🚀 Start backend: `cd backend && npm run dev`
6. 🚀 Start ML service: `cd ml-service && uvicorn app.main:app --reload --port 8000`
7. 🚀 Start frontend: `cd frontend && npm run dev`
8. 🎉 Access application: http://localhost:5173

## 💡 Tips

- **pgAdmin Query Tool**: Right-click database → **Query Tool** to run SQL queries
- **View Data**: Right-click table → **View/Edit Data** → **All Rows**
- **Check Connection**: Right-click server → **Properties** → **Connection** tab
- **Monitor Queries**: Use pgAdmin's **Dashboard** to see active connections

---

**Status**: ✅ All files and documentation ready for local PostgreSQL setup!

**Start with**: `QUICK_START_PGADMIN.md` for fastest setup, or `PGADMIN_SETUP_GUIDE.md` for detailed instructions.

