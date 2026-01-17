# 🚀 Quick Start Guide

## ✅ Is Setup Done?

**Not yet!** But it's easy - just run one script:

## 🎯 One-Command Setup

**Run this first:**
```bash
COMPLETE_SETUP.bat
```

This script will:
1. ✅ Create `.env` files (asks for your PostgreSQL password)
2. ✅ Install all dependencies
3. ✅ Test database connection
4. ✅ Create database tables (migrations)
5. ✅ Add default data (roles, permissions, admin user)
6. ✅ Optionally start all services

## 📋 What You Need Before Running

1. **PostgreSQL installed** and service running
2. **pgAdmin installed** (to create database)
3. **Your PostgreSQL password** (you'll be asked for it)

## 🔧 Step-by-Step

### Step 1: Create Database in pgAdmin (2 minutes)

1. Open **pgAdmin**
2. Right-click **Databases** → **Create** → **Database**
3. Name: `auth_framework`
4. Click **Save**

### Step 2: Run Complete Setup (5 minutes)

```bash
COMPLETE_SETUP.bat
```

Follow the prompts:
- Enter your PostgreSQL password when asked
- The script will do everything else automatically

### Step 3: Start Services

After setup completes, you can:

**Option A: Let the script start them**
- Answer "y" when asked "Do you want to start all services now?"

**Option B: Start manually later**
```bash
START_ALL_SERVICES.bat
```

## ✅ Verification

After setup, verify in pgAdmin:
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

After setup:
- **URL**: http://localhost:5173
- **Email**: `admin@example.com`
- **Password**: `Admin123!@#`

## 🐛 Troubleshooting

### "Database connection failed"
- Make sure PostgreSQL service is running
- Verify database `auth_framework` exists in pgAdmin
- Check password is correct

### "Database does not exist"
- Create it in pgAdmin first (see Step 1)

### "Cannot find module"
- The setup script installs dependencies automatically
- If it fails, run manually: `cd backend && npm install`

## 📚 More Help

- **Detailed Setup**: See `PGADMIN_SETUP_GUIDE.md`
- **Quick Reference**: See `QUICK_START_PGADMIN.md`
- **Checklist**: See `SETUP_CHECKLIST.md`

---

**TL;DR**: 
1. Create database `auth_framework` in pgAdmin
2. Run `COMPLETE_SETUP.bat`
3. Done! 🎉

