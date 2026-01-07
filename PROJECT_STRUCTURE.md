# Project Structure Overview

## 📁 Complete Project Structure

```
Final Year Project/
│
├── 📂 backend/                          # Node.js + Express Backend API
│   ├── 📂 config/
│   │   └── database.js                  # Database configuration
│   ├── 📂 migrations/                   # Database migrations
│   │   ├── 20240101000000-enable-uuid-extension.js
│   │   ├── 20240101000001-create-users.js
│   │   ├── 20240101000002-create-roles.js
│   │   ├── 20240101000003-create-permissions.js
│   │   ├── 20240101000004-create-role-permissions.js
│   │   ├── 20240101000005-create-sessions.js
│   │   ├── 20240101000006-create-access-logs.js
│   │   └── 20240101000007-create-mfa-tokens.js
│   ├── 📂 seeders/                      # Initial data seeders
│   │   ├── 20240101000001-seed-roles.js
│   │   ├── 20240101000002-seed-permissions.js
│   │   └── 20240101000003-seed-admin-user.js
│   ├── 📂 src/
│   │   ├── 📂 controllers/              # Request handlers
│   │   │   ├── authController.js        # Authentication (login, register, logout)
│   │   │   ├── mfaController.js         # MFA OTP generation/verification
│   │   │   ├── userController.js        # User management
│   │   │   ├── logsController.js        # Access logs management
│   │   │   └── mlController.js          # ML metrics
│   │   ├── 📂 middleware/               # Express middleware
│   │   │   ├── auth.js                  # JWT authentication
│   │   │   └── rbac.js                  # Role-based access control + AI risk
│   │   ├── 📂 models/                   # Sequelize database models
│   │   │   ├── index.js                 # Model initialization
│   │   │   ├── User.js                  # User model
│   │   │   ├── Role.js                  # Role model
│   │   │   ├── Permission.js            # Permission model
│   │   │   ├── RolePermission.js        # Role-Permission mapping
│   │   │   ├── Session.js                # Session model
│   │   │   ├── AccessLog.js             # Access log model
│   │   │   └── MFAToken.js              # MFA token model
│   │   ├── 📂 routes/                   # API routes
│   │   │   ├── auth.js                  # /api/auth/*
│   │   │   ├── users.js                 # /api/users/*
│   │   │   ├── logs.js                  # /api/logs/*
│   │   │   ├── ml.js                    # /api/ml/*
│   │   │   └── dashboard.js             # /api/dashboard
│   │   ├── 📂 services/                 # External service clients
│   │   │   └── mlService.js              # ML service HTTP client
│   │   ├── 📂 utils/                    # Utility functions
│   │   │   ├── logger.js                # Winston logger
│   │   │   └── contextCollector.js      # Context feature collection
│   │   └── app.js                       # Express app entry point
│   ├── .sequelizerc                     # Sequelize CLI config
│   ├── .env                             # ⚠️ CREATE THIS - Environment variables
│   ├── package.json                     # Node.js dependencies
│   └── package-lock.json
│
├── 📂 frontend/                         # React Single Page Application
│   ├── 📂 src/
│   │   ├── 📂 components/               # Reusable components
│   │   │   └── PrivateRoute.jsx          # Protected route wrapper
│   │   ├── 📂 contexts/                 # React contexts
│   │   │   └── AuthContext.jsx          # Authentication context
│   │   ├── 📂 pages/                    # Page components
│   │   │   ├── Login.jsx                # Login page
│   │   │   ├── Register.jsx             # Registration page
│   │   │   ├── Dashboard.jsx            # User dashboard
│   │   │   ├── AdminPanel.jsx           # Admin user management
│   │   │   ├── AccessLogs.jsx          # Access logs viewer
│   │   │   └── ModelMetrics.jsx         # ML metrics visualization
│   │   ├── 📂 services/                 # API clients
│   │   │   └── api.js                    # Axios HTTP client
│   │   ├── App.jsx                      # Main app component
│   │   ├── main.jsx                     # React entry point
│   │   └── index.css                    # Global styles
│   ├── index.html                       # HTML template
│   ├── vite.config.js                   # Vite configuration
│   ├── .env                             # ⚠️ OPTIONAL - Frontend config
│   ├── package.json                     # React dependencies
│   └── package-lock.json
│
├── 📂 ml-service/                       # Python FastAPI ML Service
│   ├── 📂 app/
│   │   ├── 📂 models/                   # ML model code
│   │   │   ├── __init__.py
│   │   │   └── risk_model.py            # Risk evaluation model wrapper
│   │   ├── 📂 training/                 # Model training
│   │   │   ├── __init__.py
│   │   │   └── train_model.py           # Training script
│   │   └── main.py                      # FastAPI app entry point
│   ├── 📂 models/                        # ⚠️ CREATED AFTER TRAINING
│   │   └── risk_model.pkl              # Trained ML model
│   ├── 📂 venv/                         # ⚠️ CREATE THIS - Python virtual env
│   ├── requirements.txt                 # Python dependencies
│   └── README.md
│
├── 📂 database/                         # Database schemas
│   └── schema.sql                       # Complete SQL schema
│
├── 📂 docs/                             # Documentation
│   ├── API.md                           # API documentation
│   ├── ARCHITECTURE.md                  # System architecture
│   └── SETUP.md                         # Setup instructions
│
├── 📄 README.md                         # Main project documentation
├── 📄 SETUP_GUIDE.md                    # ⭐ Complete setup guide
├── 📄 QUICKSTART.md                     # Quick reference
├── 📄 PROJECT_SUMMARY.md                # Project overview
├── 📄 PROJECT_STRUCTURE.md              # This file
├── 📄 CHECK_SETUP.bat                    # ⭐ Setup checker script
├── 📄 START_ALL_SERVICES.bat            # ⭐ Start all services script
└── 📄 .gitignore                        # Git ignore rules

```

## 🎯 Key Components Explained

### Backend (Node.js + Express)
- **Port**: 3000
- **Purpose**: REST API for authentication, authorization, and data management
- **Key Features**:
  - JWT authentication
  - RBAC middleware
  - Context-aware authorization (combines RBAC + AI)
  - MFA support
  - Access logging
  - User/role management

### Frontend (React)
- **Port**: 5173
- **Purpose**: User interface for the application
- **Key Pages**:
  - Login/Register
  - Dashboard
  - Admin Panel
  - Access Logs
  - ML Metrics

### ML Service (Python FastAPI)
- **Port**: 8000
- **Purpose**: Risk evaluation using machine learning
- **Key Features**:
  - Risk score prediction (0-1)
  - Decision making (ALLOW, MFA_REQUIRED, DENY)
  - Model metrics API

### Database (PostgreSQL)
- **Database Name**: `auth_framework`
- **Tables**:
  - `users` - User accounts
  - `roles` - Role definitions
  - `permissions` - Permission definitions
  - `role_permissions` - Role-permission mapping
  - `sessions` - JWT sessions
  - `access_logs` - All access decisions
  - `mfa_tokens` - OTP tokens

## 🔄 Data Flow

```
User Browser
    ↓
Frontend (React) - Port 5173
    ↓ HTTP/REST
Backend API (Express) - Port 3000
    ├─→ PostgreSQL Database
    └─→ ML Service (FastAPI) - Port 8000
            └─→ Returns risk score & decision
```

## 📝 Files You Need to Create

1. **backend/.env** - Backend configuration (database, JWT secrets)
2. **frontend/.env** - Frontend configuration (optional, API URL)
3. **ml-service/venv/** - Python virtual environment (run: `python -m venv venv`)
4. **ml-service/models/risk_model.pkl** - Trained model (run training script)

## 🚀 Quick Commands

### Check Setup
```bash
CHECK_SETUP.bat
```

### Start All Services
```bash
START_ALL_SERVICES.bat
```

### Manual Start (3 terminals needed)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - ML Service:**
```bash
cd ml-service
venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

## 🔑 Default Credentials

After running seeders:
- **Email**: `admin@example.com`
- **Password**: `Admin123!@#`
- **Role**: ADMIN

## 📊 Access URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **ML Service**: http://localhost:8000
- **Backend Health**: http://localhost:3000/health
- **ML Service Health**: http://localhost:8000/health

## ✅ Setup Checklist

Use `CHECK_SETUP.bat` or manually verify:

- [ ] Node.js installed
- [ ] Python installed
- [ ] PostgreSQL installed
- [ ] Database `auth_framework` created
- [ ] Backend `.env` file created
- [ ] Backend dependencies installed
- [ ] Backend migrations run
- [ ] Backend seeders run
- [ ] ML service venv created
- [ ] ML service dependencies installed
- [ ] ML model trained
- [ ] Frontend dependencies installed

## 🎓 Next Steps

1. **Read SETUP_GUIDE.md** - Complete step-by-step setup
2. **Run CHECK_SETUP.bat** - Verify your setup
3. **Create .env files** - Configure database and secrets
4. **Run migrations** - Set up database tables
5. **Train ML model** - Generate risk evaluation model
6. **Start services** - Use START_ALL_SERVICES.bat or manual
7. **Access application** - Open http://localhost:5173
8. **Login and explore** - Use admin credentials

Good luck! 🚀

