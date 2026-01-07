# Project Summary: AI-driven Role- and Context-Based Authentication & Authorization Framework

## Overview

This project implements a comprehensive authentication and authorization system that combines traditional Role-Based Access Control (RBAC) with AI-driven context-aware risk assessment. The system dynamically evaluates access requests using machine learning models to provide adaptive security.

## Key Features

### 1. Authentication
- ✅ Secure user registration with password validation
- ✅ JWT-based authentication with refresh tokens
- ✅ Session management with revocation support
- ✅ Password hashing using bcrypt (12 rounds)

### 2. Role-Based Access Control (RBAC)
- ✅ Four default roles: ADMIN, MANAGER, USER, GUEST
- ✅ Permission-based resource access
- ✅ RBAC middleware for route protection
- ✅ Admin panel for role management

### 3. Context-Aware AI Authorization
- ✅ ML model for risk evaluation
- ✅ Context collection (IP, device, location, time, behavior)
- ✅ Risk score calculation (0-1)
- ✅ Dynamic decision making: ALLOW, MFA_REQUIRED, DENY
- ✅ Integration with RBAC for comprehensive authorization

### 4. Multi-Factor Authentication (MFA)
- ✅ OTP-based MFA for medium-risk scenarios
- ✅ 6-digit OTP generation and verification
- ✅ Time-limited elevated sessions (10 minutes)
- ✅ MFA attempt logging

### 5. Comprehensive Logging
- ✅ All access decisions logged with full context
- ✅ Risk scores recorded
- ✅ Decision reasons captured
- ✅ Filterable access logs interface

### 6. ML Model Training & Evaluation
- ✅ Synthetic data generation
- ✅ Multiple model comparison (Random Forest, Logistic Regression)
- ✅ Model metrics API
- ✅ Performance visualization

### 7. Frontend UI
- ✅ Modern React SPA with Material-UI
- ✅ Login/Register pages
- ✅ Dashboard with user info and recent logs
- ✅ Admin panel for user management
- ✅ Access logs viewer with filters
- ✅ ML metrics visualization

## Technology Stack

### Backend
- Node.js 18+
- Express.js
- Sequelize ORM
- PostgreSQL
- JWT authentication
- bcrypt password hashing

### Frontend
- React 18
- Material-UI
- React Router
- Axios
- Recharts for visualization

### ML Service
- Python 3.9+
- FastAPI
- scikit-learn
- pandas, numpy

### Database
- PostgreSQL 14+

## Project Structure

```
.
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── controllers/ # Request handlers
│   │   ├── middleware/  # Auth, RBAC, context-aware auth
│   │   ├── models/      # Sequelize models
│   │   ├── routes/      # API routes
│   │   ├── services/    # ML service client
│   │   └── utils/       # Utilities (logger, context collector)
│   ├── migrations/      # Database migrations
│   └── seeders/         # Initial data
├── frontend/            # React SPA
│   └── src/
│       ├── components/ # Reusable components
│       ├── pages/       # Page components
│       ├── contexts/    # React contexts
│       └── services/    # API client
├── ml-service/          # Python FastAPI ML service
│   ├── app/
│   │   ├── models/      # ML model wrapper
│   │   └── training/    # Model training script
│   └── models/          # Trained model files
├── database/            # Database schema
└── docs/                # Documentation
```

## Decision Engine Flow

```
User Request
    ↓
JWT Authentication
    ↓
RBAC Check
    ├─ DENY → Immediate denial (log & return 403)
    └─ ALLOW → Context Collection
        ↓
        AI Risk Evaluation
        ├─ Risk < 0.4 → ALLOW (log & proceed)
        ├─ 0.4 ≤ Risk < 0.7 → MFA_REQUIRED (trigger OTP flow)
        └─ Risk ≥ 0.7 → DENY (log & return 403)
```

## Security Features

1. **Password Security**
   - Strong password policy (8+ chars, uppercase, lowercase, number, special char)
   - bcrypt hashing with 12 rounds

2. **Token Security**
   - Short-lived access tokens (15 minutes)
   - Refresh token rotation
   - Session revocation support

3. **Rate Limiting**
   - Login attempts: 5 per 15 minutes
   - OTP requests: 3 per 5 minutes

4. **Context-Aware Protection**
   - Device fingerprinting
   - IP address tracking
   - Impossible travel detection
   - Time-based risk assessment
   - Failed attempt tracking

5. **Audit Trail**
   - All access decisions logged
   - Full context snapshots
   - Risk scores recorded
   - Decision reasons captured

## Demo Scenarios

### Low Risk
- Known device and IP
- Normal business hours
- Recent successful login
- **Result**: ALLOW

### Medium Risk
- New device or IP
- Different location (same country)
- Normal business hours
- **Result**: MFA_REQUIRED

### High Risk
- Admin access from unknown IP
- Impossible travel detected
- Multiple failed attempts
- **Result**: DENY

## Setup Commands

### Database
```bash
createdb auth_framework
```

### Backend
```bash
cd backend
npm install
cp .env.example .env  # Edit with your credentials
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
npm run dev
```

### ML Service
```bash
cd ml-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m app.training.train_model
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Default Credentials

- **Email**: admin@example.com
- **Password**: Admin123!@#
- **Role**: ADMIN

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Get current user

### MFA
- `POST /api/auth/request-mfa` - Request OTP
- `POST /api/auth/verify-mfa` - Verify OTP

### Users (Admin)
- `GET /api/users` - List users
- `GET /api/users/:id` - Get user
- `PATCH /api/users/:id/role` - Update role
- `PATCH /api/users/:id/status` - Toggle status

### Logs
- `GET /api/logs` - Get access logs
- `GET /api/logs/stats` - Get statistics
- `GET /api/logs/high-risk-users` - Get high-risk users

### ML Metrics
- `GET /api/ml/metrics` - Get model metrics

## Documentation

- **README.md** - Main project documentation
- **docs/API.md** - Complete API documentation
- **docs/ARCHITECTURE.md** - System architecture details
- **docs/SETUP.md** - Detailed setup instructions

## Future Enhancements

1. Real email/SMS for MFA OTP delivery
2. GeoIP service integration for accurate location
3. Advanced device fingerprinting
4. Machine learning model retraining pipeline
5. Real-time risk monitoring dashboard
6. Anomaly detection for user behavior
7. Integration with external threat intelligence
8. Support for additional MFA methods (TOTP, WebAuthn)

## License

This project is created for educational purposes as part of a Final Year Project.



