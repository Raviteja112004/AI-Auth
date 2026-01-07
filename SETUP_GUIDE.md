# Complete Setup Guide

## 📋 Project Overview

This is a **Full-Stack AI-Driven Authentication & Authorization Framework** with:
- **Frontend**: React SPA (Port 5173)
- **Backend**: Node.js + Express API (Port 3000)
- **ML Service**: Python FastAPI (Port 8000)
- **Database**: PostgreSQL

## 🚀 Quick Setup (Step-by-Step)

### Step 1: Prerequisites Check

Verify you have these installed:
```bash
node --version    # Should be 18+
npm --version
python --version  # Should be 3.9+
psql --version   # Should be 14+
```

### Step 2: Database Setup

#### Option A: Using psql command line
```bash
psql -U postgres
CREATE DATABASE auth_framework;
\q
```

#### Option B: Using createdb command
```bash
createdb -U postgres auth_framework
```

#### Option C: Using pgAdmin
1. Open pgAdmin
2. Right-click on "Databases"
3. Create → Database
4. Name: `auth_framework`
5. Click Save

### Step 3: Backend Setup

#### 3.1 Navigate to backend directory
```bash
cd "C:\Users\Dell\OneDrive\Desktop\Final Year Project\backend"
```

#### 3.2 Create .env file
Create a file named `.env` in the `backend` folder with this content:

```env
NODE_ENV=development
PORT=3000

# Database Configuration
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

**⚠️ IMPORTANT**: Replace `your_postgres_password_here` with your actual PostgreSQL password!

#### 3.3 Install dependencies (if not already done)
```bash
npm install
```

#### 3.4 Run database migrations
```bash
npx sequelize-cli db:migrate
```

#### 3.5 Seed initial data (creates admin user)
```bash
npx sequelize-cli db:seed:all
```

#### 3.6 Start backend server
```bash
npm run dev
```

You should see: `Server running on port 3000`

**✅ Backend is now running!**

### Step 4: ML Service Setup

#### 4.1 Navigate to ml-service directory
```bash
cd "C:\Users\Dell\OneDrive\Desktop\Final Year Project\ml-service"
```

#### 4.2 Create Python virtual environment
```bash
python -m venv venv
```

#### 4.3 Activate virtual environment

**Windows (PowerShell):**
```bash
.\venv\Scripts\Activate.ps1
```

**Windows (Command Prompt):**
```bash
venv\Scripts\activate.bat
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

#### 4.4 Install Python dependencies
```bash
pip install -r requirements.txt
```

#### 4.5 Train the ML model (First time only)
```bash
python -m app.training.train_model
```

This will:
- Generate synthetic training data
- Train Random Forest and Logistic Regression models
- Select the best model
- Save it to `models/risk_model.pkl`

**Expected output:**
```
Generating synthetic data...
Training RandomForest...
Training LogisticRegression...
Model saved to models/risk_model.pkl
```

#### 4.6 Start ML service
```bash
uvicorn app.main:app --reload --port 8000
```

You should see: `Uvicorn running on http://0.0.0.0:8000`

**✅ ML Service is now running!**

### Step 5: Frontend Setup

#### 5.1 Navigate to frontend directory
```bash
cd "C:\Users\Dell\OneDrive\Desktop\Final Year Project\frontend"
```

#### 5.2 Create .env file (Optional)
Create a file named `.env` in the `frontend` folder:

```env
VITE_API_URL=http://localhost:3000/api
```

#### 5.3 Install dependencies (if not already done)
```bash
npm install
```

#### 5.4 Start frontend development server
```bash
npm run dev
```

You should see: `Local: http://localhost:5173/`

**✅ Frontend is now running!**

## 🎯 Access the Application

Open your browser and go to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **ML Service**: http://localhost:8000

## 🔑 Default Login Credentials

After running seeders, you can login with:
- **Email**: `admin@example.com`
- **Password**: `Admin123!@#`
- **Role**: ADMIN

## 📝 Running All Services

You need **3 terminal windows** open:

### Terminal 1 - Backend
```bash
cd "C:\Users\Dell\OneDrive\Desktop\Final Year Project\backend"
npm run dev
```

### Terminal 2 - ML Service
```bash
cd "C:\Users\Dell\OneDrive\Desktop\Final Year Project\ml-service"
.\venv\Scripts\Activate.ps1  # Windows PowerShell
# OR: venv\Scripts\activate.bat  # Windows CMD
uvicorn app.main:app --reload --port 8000
```

### Terminal 3 - Frontend
```bash
cd "C:\Users\Dell\OneDrive\Desktop\Final Year Project\frontend"
npm run dev
```

## 🧪 Testing the System

### 1. Register a New User
1. Go to http://localhost:5173/register
2. Fill in the form
3. Password must have: 8+ chars, uppercase, lowercase, number, special char
4. Click Register

### 2. Login
1. Go to http://localhost:5173/login
2. Use admin credentials or your new account
3. Click Login

### 3. View Dashboard
- After login, you'll see your dashboard
- View recent access logs
- See accessible resources based on your role

### 4. Test MFA (Multi-Factor Authentication)
- Login from a new browser/incognito window
- System may detect new device and require MFA
- Check backend console for OTP (development mode shows it)

### 5. Admin Panel (Admin Only)
- Navigate to Admin panel
- Manage users and roles
- View and filter access logs

### 6. ML Metrics (Admin Only)
- View model performance metrics
- See confusion matrix
- Check accuracy, precision, recall

## 🐛 Troubleshooting

### Database Connection Error
**Problem**: `Connection refused` or `password authentication failed`

**Solution**:
1. Check PostgreSQL is running: `pg_isready`
2. Verify database exists: `psql -U postgres -l`
3. Check `.env` file has correct credentials
4. Try: `psql -U postgres -d auth_framework` to test connection

### ML Service Not Responding
**Problem**: `Connection refused` on port 8000

**Solution**:
1. Check if ML service is running: `netstat -an | findstr 8000`
2. Verify model file exists: `ml-service\models\risk_model.pkl`
3. If missing, train model: `python -m app.training.train_model`
4. Check virtual environment is activated

### CORS Errors
**Problem**: CORS policy error in browser

**Solution**:
1. Verify backend is running on port 3000
2. Check frontend `.env` has correct API URL
3. Restart both backend and frontend

### JWT Token Errors
**Problem**: `Token expired` or `Invalid token`

**Solution**:
1. Check `JWT_SECRET` is set in backend `.env`
2. Token expires in 15 minutes - login again
3. Clear browser localStorage and login fresh

### Module Not Found Errors
**Problem**: `Cannot find module` errors

**Solution**:
1. Delete `node_modules` folder
2. Delete `package-lock.json`
3. Run `npm install` again

### Python Import Errors
**Problem**: `ModuleNotFoundError`

**Solution**:
1. Ensure virtual environment is activated
2. Run `pip install -r requirements.txt`
3. Check you're in the correct directory

## 📊 Project Structure

```
Final Year Project/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth, RBAC, context-aware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # ML service client
│   │   └── utils/          # Utilities
│   ├── migrations/         # Database migrations
│   ├── seeders/            # Initial data
│   ├── .env               # Configuration (create this)
│   └── package.json
│
├── frontend/               # React SPA
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   └── services/      # API client
│   ├── .env              # Configuration (optional)
│   └── package.json
│
├── ml-service/            # Python FastAPI ML Service
│   ├── app/
│   │   ├── models/        # ML model wrapper
│   │   └── training/      # Training script
│   ├── models/            # Trained models (created after training)
│   ├── venv/              # Virtual environment (create this)
│   └── requirements.txt
│
├── database/              # Database schema
│   └── schema.sql
│
└── docs/                  # Documentation
    ├── API.md
    ├── ARCHITECTURE.md
    └── SETUP.md
```

## ✅ Setup Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `auth_framework` created
- [ ] Backend `.env` file created with correct database credentials
- [ ] Backend dependencies installed (`npm install`)
- [ ] Backend migrations run (`npx sequelize-cli db:migrate`)
- [ ] Backend seeders run (`npx sequelize-cli db:seed:all`)
- [ ] Backend server running on port 3000
- [ ] Python virtual environment created
- [ ] ML service dependencies installed
- [ ] ML model trained (`python -m app.training.train_model`)
- [ ] ML service running on port 8000
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Frontend server running on port 5173
- [ ] Can access http://localhost:5173
- [ ] Can login with admin credentials

## 🎓 Next Steps

1. **Explore the Dashboard**: See your user info and recent logs
2. **Test Different Roles**: Create users with different roles
3. **View Access Logs**: See how the system logs all decisions
4. **Check ML Metrics**: View model performance (admin only)
5. **Test MFA**: Try logging in from different devices/IPs
6. **Review Code**: Check the implementation in each component

## 📚 Documentation

- **README.md** - Main project documentation
- **docs/API.md** - Complete API documentation
- **docs/ARCHITECTURE.md** - System architecture
- **docs/SETUP.md** - Detailed setup instructions
- **QUICKSTART.md** - Quick reference guide

## 🆘 Need Help?

If you encounter issues:
1. Check the Troubleshooting section above
2. Review the error messages carefully
3. Verify all prerequisites are installed
4. Check that all services are running
5. Review the logs in each terminal window

Good luck with your project! 🚀

