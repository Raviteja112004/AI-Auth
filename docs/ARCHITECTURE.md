# Architecture Documentation

## System Overview

The AI-driven Authentication & Authorization Framework is a full-stack application that combines traditional RBAC with AI-based risk assessment for adaptive security.

## Components

### 1. Frontend (React SPA)
- **Technology**: React 18, Material-UI, React Router
- **Purpose**: User interface for authentication, dashboard, admin panel, logs, and metrics
- **Port**: 5173

### 2. Backend API (Node.js + Express)
- **Technology**: Node.js, Express, Sequelize ORM
- **Purpose**: REST API for authentication, authorization, user management, and logging
- **Port**: 3000
- **Key Features**:
  - JWT-based authentication
  - RBAC middleware
  - Context-aware authorization
  - Access logging
  - MFA support

### 3. ML Service (Python FastAPI)
- **Technology**: FastAPI, scikit-learn
- **Purpose**: Risk evaluation using ML models
- **Port**: 8000
- **Key Features**:
  - Risk score prediction
  - Decision making (ALLOW, MFA_REQUIRED, DENY)
  - Model metrics API

### 4. Database (PostgreSQL)
- **Purpose**: Store users, roles, permissions, sessions, access logs, MFA tokens
- **Schema**: See `database/schema.sql`

## Data Flow

### Authentication Flow

1. User submits credentials → Frontend
2. Frontend → Backend `/auth/login`
3. Backend validates credentials
4. Backend collects context (IP, device, location, time)
5. Backend → ML Service `/risk-evaluate`
6. ML Service returns risk score and decision
7. Backend makes final decision:
   - Low risk → Generate JWT, allow login
   - Medium risk → Require MFA
   - High risk → Deny login
8. Backend logs decision to `access_logs`
9. Frontend receives response

### Authorization Flow

1. User makes API request → Frontend
2. Frontend includes JWT in Authorization header
3. Backend middleware validates JWT
4. RBAC middleware checks role permissions
5. If RBAC allows:
   - Collect context
   - Call ML Service for risk evaluation
   - Make final decision
6. Log decision to `access_logs`
7. Return response to frontend

## Decision Engine

The decision engine combines RBAC and AI risk assessment:

```
RBAC Check
  ├─ DENY → Immediate denial (no AI check)
  └─ ALLOW → AI Risk Evaluation
      ├─ Risk < 0.4 → ALLOW
      ├─ 0.4 ≤ Risk < 0.7 → MFA_REQUIRED
      └─ Risk ≥ 0.7 → DENY
```

## Security Features

### Authentication
- Password hashing with bcrypt (12 rounds)
- JWT tokens with short expiry (15 minutes)
- Refresh tokens for session renewal
- Session management with revocation support

### Authorization
- Role-based access control (RBAC)
- Context-aware risk assessment
- Multi-factor authentication (MFA) for medium-risk scenarios
- Rate limiting on auth endpoints

### Logging & Auditing
- All access decisions logged with full context
- Risk scores recorded
- Decision reasons captured
- User activity tracking

## ML Model

### Features
- User role (one-hot encoded)
- Account age
- Device/IP novelty
- Impossible travel detection
- Time-based features (cyclic encoding)
- Failed attempt counts
- Resource sensitivity

### Model Training
- Synthetic data generation
- Multiple models (Random Forest, Logistic Regression)
- Best model selected by F1 score
- Model saved as pickle file

### Risk Thresholds
- **Low Risk** (< 0.4): ALLOW
- **Medium Risk** (0.4 - 0.7): MFA_REQUIRED
- **High Risk** (≥ 0.7): DENY

## Database Schema

### Core Tables
- `users`: User accounts
- `roles`: Role definitions
- `permissions`: Permission definitions
- `role_permissions`: Role-permission mapping
- `sessions`: Active JWT sessions
- `access_logs`: All access decisions
- `mfa_tokens`: OTP tokens for MFA

## Deployment Considerations

### Environment Variables
- Backend: Database credentials, JWT secrets, ML service URL
- Frontend: API URL
- ML Service: Model path

### Security
- Use HTTPS in production
- Secure JWT secrets (32+ characters)
- Enable database SSL
- Configure CORS properly
- Rate limit all endpoints
- Monitor access logs for anomalies

### Scalability
- Use connection pooling for database
- Cache ML model in memory
- Consider Redis for session storage
- Load balance API servers
- Separate read/write database replicas

## Monitoring

### Key Metrics
- Authentication success/failure rates
- MFA requirement rate
- Risk score distribution
- Model accuracy over time
- False positive/negative rates
- API response times

### Alerts
- High denial rate
- Model accuracy degradation
- Unusual risk patterns
- Failed login spikes
- Service unavailability



