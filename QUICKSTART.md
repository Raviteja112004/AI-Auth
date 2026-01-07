# Quick Start Guide

## Prerequisites Check

```bash
node --version  # Should be 18+
python --version  # Should be 3.9+
psql --version  # Should be 14+
```

## 5-Minute Setup

### 1. Database (1 minute)
```bash
createdb auth_framework
```

### 2. Backend (2 minutes)
```bash
cd backend
npm install
# Create .env file with database credentials
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
npm run dev
```

### 3. ML Service (1 minute)
```bash
cd ml-service
python -m venv venv
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate
pip install -r requirements.txt
python -m app.training.train_model
uvicorn app.main:app --reload --port 8000
```

### 4. Frontend (1 minute)
```bash
cd frontend
npm install
npm run dev
```

## Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **ML Service**: http://localhost:8000

## Default Login

- **Email**: admin@example.com
- **Password**: Admin123!@#

## Test MFA Flow

1. Login with admin credentials
2. In a new browser/incognito window, try to access admin panel
3. System should detect new device/IP and require MFA
4. Check backend console for OTP (development mode)

## Key Files to Configure

### Backend `.env`
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=auth_framework
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_min_32_chars
ML_SERVICE_URL=http://localhost:8000
```

### Frontend `.env` (optional)
```
VITE_API_URL=http://localhost:3000/api
```

## Common Issues

**Database connection error**: Check PostgreSQL is running and credentials are correct

**ML service not responding**: Ensure model is trained (`python -m app.training.train_model`)

**CORS errors**: Verify backend CORS configuration and frontend API URL

**JWT errors**: Check JWT_SECRET is set and tokens are being sent correctly

## Next Steps

1. Register a new user
2. Explore the dashboard
3. View access logs
4. Check ML metrics (admin only)
5. Test different risk scenarios

For detailed setup, see `docs/SETUP.md`



