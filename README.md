# AI-driven Role- and Context-Based Authentication & Authorization Framework

## Abstract

This project implements a comprehensive authentication and authorization system that combines traditional Role-Based Access Control (RBAC) with AI-driven context-aware risk assessment. The system dynamically evaluates access requests using machine learning models that analyze contextual features such as user behavior patterns, device fingerprints, geolocation, time-based patterns, and historical access patterns. By integrating RBAC with AI-based risk scoring, the framework provides adaptive security that can detect and respond to suspicious activities in real-time, requiring Multi-Factor Authentication (MFA) for medium-risk scenarios and denying access for high-risk situations. This approach offers superior security compared to static RBAC systems by adapting to evolving threat landscapes and user behavior anomalies.

## Problem Statement

Traditional authentication and authorization systems rely on static role-based permissions that don't adapt to changing contexts or emerging threats. A user with valid credentials can access resources from any location, device, or time without additional verification, making systems vulnerable to credential theft, device hijacking, and privilege escalation attacks. This project addresses these limitations by implementing a dynamic, context-aware authorization framework that evaluates risk in real-time and adjusts security measures accordingly.

## Objectives

1. **Secure Authentication**: Implement JWT-based authentication with secure password hashing and session management
2. **Role-Based Access Control**: Define and enforce role-based permissions for different resources
3. **Context-Aware Authorization**: Integrate AI/ML models to evaluate risk based on contextual features
4. **Adaptive Security**: Dynamically require MFA or deny access based on risk assessment
5. **Comprehensive Logging**: Maintain detailed audit logs of all access decisions
6. **Admin Management**: Provide interfaces for managing users, roles, and permissions
7. **Model Monitoring**: Track and visualize ML model performance and decision metrics

## Architecture

```
┌─────────────┐
│   React     │  Frontend (SPA)
│  Frontend   │
└──────┬──────┘
       │ HTTP/REST
       │
┌──────▼──────────────────┐
│   Node.js + Express     │  Backend API
│   - JWT Auth            │
│   - RBAC Middleware     │
│   - Context Collection   │
└──────┬──────────────────┘
       │
       ├──────────────┬─────────────────┐
       │              │                 │
┌──────▼──────┐  ┌───▼──────┐  ┌──────▼──────┐
│ PostgreSQL  │  │  Python   │  │   Redis     │
│  Database   │  │  ML Service│  │  (Optional) │
│             │  │ FastAPI   │  │             │
└─────────────┘  └───────────┘  └─────────────┘
```

### Data Flow

1. **User Request** → Frontend sends authenticated request with JWT
2. **RBAC Check** → Backend middleware verifies user role has permission
3. **Context Collection** → Backend gathers contextual features (IP, device, time, etc.)
4. **AI Risk Evaluation** → ML service evaluates risk score and returns decision
5. **Decision Engine** → Combines RBAC result with AI decision:
   - RBAC DENY → Immediate denial
   - RBAC ALLOW + AI ALLOW → Grant access
   - RBAC ALLOW + AI MFA_REQUIRED → Trigger OTP flow
   - RBAC ALLOW + AI DENY → Block and log
6. **Logging** → All decisions logged to `access_logs` with full context

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL 14+
- **ORM**: Sequelize
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Validation**: express-validator

### Frontend
- **Framework**: React 18+
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Routing**: React Router
- **UI Library**: Material-UI (MUI) or Tailwind CSS
- **Charts**: Recharts or Chart.js

### ML Service
- **Framework**: FastAPI
- **ML Libraries**: scikit-learn, pandas, numpy
- **Model Formats**: pickle/joblib

### Database
- **RDBMS**: PostgreSQL
- **Migrations**: Sequelize CLI

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── app.js
│   ├── migrations/
│   ├── seeders/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   └── package.json
├── ml-service/
│   ├── app/
│   │   ├── models/
│   │   ├── training/
│   │   └── main.py
│   ├── notebooks/
│   └── requirements.txt
├── database/
│   └── schema.sql
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- PostgreSQL 14+
- Git

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb auth_framework

# Or using psql
psql -U postgres
CREATE DATABASE auth_framework;
\q
```

### 2. Backend Setup

```bash
cd backend
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
npx sequelize-cli db:migrate

# Seed initial data (optional)
npx sequelize-cli db:seed:all

# Start backend server
npm run dev
```

Backend will run on `http://localhost:3000`

### 3. ML Service Setup

```bash
cd ml-service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Train models (first time)
python -m app.training.train_model

# Start ML service
uvicorn app.main:app --reload --port 8000
```

ML Service will run on `http://localhost:8000`

### 4. Frontend Setup

```bash
cd frontend
npm install

# Configure API endpoint
cp .env.example .env
# Edit .env with backend URL

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

## Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=auth_framework
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d
ML_SERVICE_URL=http://localhost:8000
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000/api
```

### ML Service (.env)
```
MODEL_PATH=./models/risk_model.pkl
```

## Creating Sample Users and Roles

### Using Seeder Scripts

```bash
cd backend
npx sequelize-cli db:seed:all
```

### Using API (after starting server)

```bash
# Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "Admin123!@#"
  }'

# Login to get token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!@#"
  }'
```

## Demo Scenarios

### Low Risk Scenario
- User logs in from known device and IP
- Normal business hours
- Recent successful login history
- Expected result: **ALLOW**

### Medium Risk Scenario
- User logs in from new device
- Different location but same country
- Normal business hours
- Expected result: **MFA_REQUIRED**

### High Risk Scenario
- User attempts admin access from unknown IP
- Impossible travel detected (location change in short time)
- Multiple failed attempts recently
- Expected result: **DENY**

## API Documentation

See `docs/API.md` for detailed API documentation including:
- Authentication endpoints
- User management endpoints
- Role and permission management
- Access logs endpoints
- ML metrics endpoints

## Security Considerations

### Threat Model and Mitigations

1. **Credential Theft**
   - Mitigation: Strong password policy, bcrypt hashing, rate limiting on login

2. **Privilege Escalation**
   - Mitigation: RBAC middleware, permission checks on every request

3. **Brute Force Attacks**
   - Mitigation: Rate limiting, account lockout after failed attempts

4. **Device Hijacking**
   - Mitigation: Device fingerprinting, context-aware risk assessment

5. **Session Hijacking**
   - Mitigation: Short-lived JWTs, refresh token rotation, session revocation

## License

This project is created for educational purposes as part of a Final Year Project.



