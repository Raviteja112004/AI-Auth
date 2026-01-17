# Setup Checklist - Before Running START_ALL_SERVICES.bat

## ✅ Pre-Flight Checklist

Before you can start your project, make sure you've completed these steps:

### 1. ✅ PostgreSQL Setup
- [ ] PostgreSQL is installed
- [ ] PostgreSQL service is running
- [ ] pgAdmin is installed and accessible
- [ ] Database `auth_framework` created in pgAdmin

### 2. ✅ Environment Files
- [ ] `backend/.env` file exists with correct PostgreSQL credentials
- [ ] `frontend/.env` file exists (optional but recommended)

### 3. ✅ Database Setup
- [ ] Migrations run successfully (`npx sequelize-cli db:migrate`)
- [ ] Seeders run successfully (`npx sequelize-cli db:seed:all`)
- [ ] Tables visible in pgAdmin

### 4. ✅ Dependencies Installed
- [ ] Backend: `cd backend && npm install`
- [ ] Frontend: `cd frontend && npm install`
- [ ] ML Service: Python virtual environment created and dependencies installed

## 🚀 Quick Setup (Automated)

**Run the complete setup script:**
```bash
COMPLETE_SETUP.bat
```

This will:
1. ✅ Create .env files (if they don't exist)
2. ✅ Install dependencies
3. ✅ Test database connection
4. ✅ Run migrations (create tables)
5. ✅ Run seeders (add default data)
6. ✅ Optionally start all services

## 📋 Manual Setup Steps

If you prefer to set up manually:

### Step 1: Create Database in pgAdmin
1. Open pgAdmin
2. Right-click **Databases** → **Create** → **Database**
3. Name: `auth_framework`
4. Click **Save**

### Step 2: Create .env Files
Run: `CREATE_ENV_FILES.bat` or create manually:

**backend/.env:**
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

**frontend/.env:**
```env
VITE_API_URL=http://localhost:3000/api
```

### Step 3: Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install

cd ../ml-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### Step 4: Run Migrations and Seeders
```bash
cd backend
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
```

### Step 5: Verify in pgAdmin
- Refresh `auth_framework` database
- Check **Schemas** → **public** → **Tables**
- Should see 7 tables: users, roles, permissions, role_permissions, sessions, access_logs, mfa_tokens

## ✅ Ready to Start?

Once all checklist items are complete, you can run:
```bash
START_ALL_SERVICES.bat
```

Or start manually:
- **Backend**: `cd backend && npm run dev`
- **ML Service**: `cd ml-service && venv\Scripts\activate && uvicorn app.main:app --reload --port 8000`
- **Frontend**: `cd frontend && npm run dev`

## 🎯 Default Login

After setup:
- **Email**: `admin@example.com`
- **Password**: `Admin123!@#`
- **Role**: ADMIN

## 🐛 Troubleshooting

### "Database connection failed"
- Check PostgreSQL service is running
- Verify database `auth_framework` exists in pgAdmin
- Check `.env` file has correct credentials

### "relation does not exist"
- Run migrations: `cd backend && npx sequelize-cli db:migrate`

### "Cannot find module"
- Install dependencies: `npm install` in backend and frontend folders

---

**Status**: Run `COMPLETE_SETUP.bat` to automate everything! 🚀

