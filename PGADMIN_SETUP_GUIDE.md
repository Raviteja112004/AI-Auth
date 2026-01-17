# pgAdmin PostgreSQL Setup Guide

This guide will help you connect PostgreSQL locally using pgAdmin and set up your project.

## 📋 Prerequisites

- ✅ PostgreSQL installed on your PC
- ✅ pgAdmin installed on your PC
- ✅ PostgreSQL service running

## Step 1: Connect to PostgreSQL Server in pgAdmin

### 1.1 Open pgAdmin

1. Launch **pgAdmin** from your Start menu or desktop shortcut
2. You may be prompted to set a master password (save this securely)

### 1.2 Connect to Local PostgreSQL Server

1. In the left sidebar, expand **Servers**
2. If you see a server already listed (usually named "PostgreSQL 15" or similar):
   - Right-click on it → **Properties**
   - Go to **Connection** tab
   - Note down:
     - **Host**: Usually `localhost` or `127.0.0.1`
     - **Port**: Usually `5432`
     - **Maintenance database**: Usually `postgres`
     - **Username**: Usually `postgres`
     - **Password**: Your PostgreSQL password (if you set one during installation)

3. If no server is listed:
   - Right-click **Servers** → **Create** → **Server**
   - **General** tab:
     - **Name**: `Local PostgreSQL` (or any name you prefer)
   - **Connection** tab:
     - **Host name/address**: `localhost`
     - **Port**: `5432`
     - **Maintenance database**: `postgres`
     - **Username**: `postgres`
     - **Password**: Your PostgreSQL password
   - Click **Save**

### 1.3 Test Connection

1. Click on your server in the left sidebar
2. If it connects successfully, you'll see databases listed
3. If it asks for a password, enter your PostgreSQL password

## Step 2: Create the Database

### 2.1 Create Database via pgAdmin

1. In pgAdmin, expand your server (e.g., "PostgreSQL 15")
2. Right-click on **Databases** → **Create** → **Database**
3. In the **General** tab:
   - **Database**: `auth_framework`
   - **Owner**: `postgres` (default)
4. In the **Definition** tab:
   - **Encoding**: `UTF8` (default)
   - **Template**: `template0` (recommended for clean database)
5. Click **Save**

### 2.2 Verify Database Creation

1. Expand **Databases** in the left sidebar
2. You should see `auth_framework` listed
3. Click on it to select it

## Step 3: Get Your Connection Details

Before creating the `.env` file, note down these details from pgAdmin:

1. **Host**: `localhost` (or `127.0.0.1`)
2. **Port**: `5432` (default PostgreSQL port)
3. **Database**: `auth_framework`
4. **Username**: `postgres` (or your PostgreSQL username)
5. **Password**: Your PostgreSQL password

### Finding Your Password

If you don't remember your PostgreSQL password:

**Option 1: Check pgAdmin Saved Passwords**
- pgAdmin may have saved your password
- Right-click server → **Properties** → **Connection** tab
- If password is saved, it will show dots (••••)

**Option 2: Reset Password**
1. Open Command Prompt as Administrator
2. Navigate to PostgreSQL bin directory (usually `C:\Program Files\PostgreSQL\15\bin`)
3. Run:
   ```cmd
   psql -U postgres
   ```
4. If it asks for password and you don't know it:
   - Edit `pg_hba.conf` file (usually in `C:\Program Files\PostgreSQL\15\data\`)
   - Find line: `host all all 127.0.0.1/32 md5`
   - Change `md5` to `trust`
   - Restart PostgreSQL service
   - Connect without password: `psql -U postgres`
   - Change password: `ALTER USER postgres WITH PASSWORD 'newpassword';`
   - Change `pg_hba.conf` back to `md5`
   - Restart PostgreSQL service

## Step 4: Create .env Files

### 4.1 Backend .env File

1. Navigate to `backend` folder in your project
2. Create a new file named `.env` (no extension, just `.env`)
3. Copy the content from `backend/.env.example` (if it exists) or use this template:

```env
# Node Environment
NODE_ENV=development
PORT=3000

# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=auth_framework
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here

# JWT Secrets (IMPORTANT: Change these in production!)
JWT_SECRET=auth_framework_jwt_secret_key_min_32_characters_long_for_security_12345
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=auth_framework_refresh_secret_key_min_32_characters_long_12345
JWT_REFRESH_EXPIRES_IN=7d

# ML Service URL
ML_SERVICE_URL=http://localhost:8000

# Logging
LOG_LEVEL=info
```

4. **Replace `your_postgres_password_here`** with your actual PostgreSQL password

### 4.2 Frontend .env File (Optional)

1. Navigate to `frontend` folder in your project
2. Create a new file named `.env` (no extension)
3. Add this content:

```env
VITE_API_URL=http://localhost:3000/api
```

## Step 5: Run Database Migrations

After creating the database and `.env` file:

1. Open Command Prompt or PowerShell
2. Navigate to your project's `backend` folder:
   ```cmd
   cd "C:\Users\ravit\OneDrive\Desktop\PROJECT\Ai_Authentication-\backend"
   ```

3. Install dependencies (if not already done):
   ```cmd
   npm install
   ```

4. Run migrations to create tables:
   ```cmd
   npx sequelize-cli db:migrate
   ```

5. Seed initial data (creates admin user and roles):
   ```cmd
   npx sequelize-cli db:seed:all
   ```

## Step 6: Verify Setup in pgAdmin

1. In pgAdmin, refresh the `auth_framework` database
2. Expand `auth_framework` → **Schemas** → **public** → **Tables**
3. You should see these tables:
   - `users`
   - `roles`
   - `permissions`
   - `role_permissions`
   - `sessions`
   - `access_logs`
   - `mfa_tokens`

4. Right-click on `users` → **View/Edit Data** → **All Rows**
5. You should see the admin user: `admin@example.com`

## Step 7: Test Backend Connection

1. Start the backend server:
   ```cmd
   cd backend
   npm run dev
   ```

2. You should see:
   ```
   Database connection established
   Server running on port 3000
   Environment: development
   ```

3. If you see connection errors, check:
   - PostgreSQL service is running
   - `.env` file has correct password
   - Database `auth_framework` exists
   - Port 5432 is not blocked

## 🐛 Troubleshooting

### Issue: "password authentication failed"

**Solution:**
1. Verify password in `.env` file matches your PostgreSQL password
2. Test connection in pgAdmin first
3. Try connecting via psql:
   ```cmd
   psql -U postgres -d auth_framework
   ```

### Issue: "database does not exist"

**Solution:**
1. Create database in pgAdmin (see Step 2)
2. Verify database name in `.env` matches exactly: `auth_framework`

### Issue: "connection refused"

**Solution:**
1. Check PostgreSQL service is running:
   - Open Services app (Win+R → `services.msc`)
   - Look for "postgresql-x64-XX" service
   - Ensure it's "Running"
2. Check port 5432 is not blocked by firewall
3. Verify `DB_HOST` in `.env` is `localhost` or `127.0.0.1`

### Issue: "relation does not exist"

**Solution:**
1. Run migrations:
   ```cmd
   cd backend
   npx sequelize-cli db:migrate
   ```
2. Verify tables exist in pgAdmin

### Issue: Can't connect in pgAdmin

**Solution:**
1. Check PostgreSQL service is running
2. Verify port 5432 is correct
3. Try `localhost` instead of `127.0.0.1` or vice versa
4. Check Windows Firewall settings

## ✅ Verification Checklist

- [ ] PostgreSQL service is running
- [ ] Connected to PostgreSQL server in pgAdmin
- [ ] Database `auth_framework` created in pgAdmin
- [ ] `.env` file created in `backend/` folder
- [ ] `DB_PASSWORD` set correctly in `.env`
- [ ] Migrations run successfully
- [ ] Seeders run successfully
- [ ] Tables visible in pgAdmin
- [ ] Backend server starts without errors
- [ ] Database connection message appears in logs

## 🎯 Quick Reference

### Default Admin Credentials (after seeding)
- **Email**: `admin@example.com`
- **Password**: `Admin123!@#`
- **Role**: ADMIN

### Connection Details (Default)
- **Host**: `localhost`
- **Port**: `5432`
- **Database**: `auth_framework`
- **Username**: `postgres`
- **Password**: (Your PostgreSQL password)

### Useful pgAdmin Queries

**View all users:**
```sql
SELECT id, name, email, role, created_at FROM users;
```

**View all roles:**
```sql
SELECT * FROM roles;
```

**View access logs:**
```sql
SELECT * FROM access_logs ORDER BY created_at DESC LIMIT 10;
```

**Check database size:**
```sql
SELECT pg_size_pretty(pg_database_size('auth_framework'));
```

## 📚 Next Steps

After successful setup:

1. ✅ Database connected via pgAdmin
2. ✅ `.env` files created
3. ✅ Migrations run
4. ✅ Seeders run
5. 🚀 Start backend: `cd backend && npm run dev`
6. 🚀 Start ML service: `cd ml-service && uvicorn app.main:app --reload --port 8000`
7. 🚀 Start frontend: `cd frontend && npm run dev`
8. 🎉 Access application: http://localhost:5173

---

**Need Help?** Check `POSTGRESQL_SETUP.md` for more detailed troubleshooting or `DATABASE_CONNECTION_CHANGES.md` for technical details.

