# Setup Guide

## Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- PostgreSQL 14+
- Git

## Step-by-Step Setup

### 1. Clone/Download Project

```bash
cd "Final Year Project"
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb auth_framework

# Or using psql
psql -U postgres
CREATE DATABASE auth_framework;
\q
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
# Edit .env with your database credentials:
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=auth_framework
# DB_USER=postgres
# DB_PASSWORD=your_password
# JWT_SECRET=your_super_secret_jwt_key_min_32_chars
# JWT_REFRESH_SECRET=your_refresh_secret_min_32_chars
# ML_SERVICE_URL=http://localhost:8000

# Run migrations
npx sequelize-cli db:migrate

# Seed initial data (optional)
npx sequelize-cli db:seed:all

# Start backend server
npm run dev
```

Backend will run on `http://localhost:3000`

### 4. ML Service Setup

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

# Train models (first time only)
python -m app.training.train_model

# This will create models/risk_model.pkl

# Start ML service
uvicorn app.main:app --reload --port 8000
```

ML Service will run on `http://localhost:8000`

### 5. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file (optional)
# VITE_API_URL=http://localhost:3000/api

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

## Default Credentials

After running seeders:
- **Email**: admin@example.com
- **Password**: Admin123!@#

## Testing the System

### 1. Register a New User
- Go to `http://localhost:5173/register`
- Create an account

### 2. Login
- Go to `http://localhost:5173/login`
- Use admin credentials or your new account

### 3. Test MFA
- Login from a new device/IP (or modify context in code)
- System should require MFA
- Check console/logs for OTP (development mode)

### 4. View Dashboard
- After login, you'll see your dashboard
- View recent access logs
- See accessible resources

### 5. Admin Panel (Admin Only)
- Navigate to Admin panel
- Manage users and roles
- View access logs with filters

### 6. ML Metrics (Admin Only)
- View model performance metrics
- See confusion matrix
- Check accuracy, precision, recall

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check database credentials in `.env`
- Ensure database exists

### ML Service Not Responding
- Verify ML service is running on port 8000
- Check if model file exists: `ml-service/models/risk_model.pkl`
- Train model if missing: `python -m app.training.train_model`

### CORS Errors
- Ensure backend CORS is configured
- Check frontend API URL in `.env`

### JWT Errors
- Verify JWT_SECRET is set in backend `.env`
- Check token expiry
- Ensure tokens are sent in Authorization header

## Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use strong JWT secrets (32+ characters)
3. Enable HTTPS
4. Configure database SSL
5. Set up proper logging
6. Use process manager (PM2)

### Frontend
1. Build: `npm run build`
2. Serve with nginx or similar
3. Configure API URL for production

### ML Service
1. Use production WSGI server (Gunicorn)
2. Load model at startup
3. Monitor model performance
4. Retrain periodically

### Database
1. Enable SSL connections
2. Set up backups
3. Configure connection pooling
4. Use read replicas for scaling



