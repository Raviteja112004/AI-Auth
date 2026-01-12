# Quick Start Guide - Running the Project

## 🚀 Fastest Way to Start

**Option 1: Use the Batch Script (Easiest)**
```bash
# Double-click or run:
START_PROJECT.bat
```

This will open 3 separate windows, one for each service.

**Option 2: Manual Start (3 Terminals)**

### Terminal 1 - Backend
```bash
cd backend
npm run dev
```
Should see: `Server running on port 3000`

### Terminal 2 - ML Service
```bash
cd ml-service
.\venv\Scripts\Activate.ps1  # Windows PowerShell
# OR: venv\Scripts\activate.bat  # Windows CMD
uvicorn app.main:app --reload --port 8000
```
Should see: `Uvicorn running on http://0.0.0.0:8000`

### Terminal 3 - Frontend
```bash
cd frontend
npm run dev
```
Should see: `Local: http://localhost:5173/`

## ✅ Verify Services Are Running

Open these URLs in your browser:

1. **Backend Health Check**: http://localhost:3000/health
   - Should return: `{"status":"ok","timestamp":"..."}`

2. **ML Service Health**: http://localhost:8000/health
   - Should return: `{"status":"healthy","model_loaded":true,...}`

3. **Frontend**: http://localhost:5173
   - Should show the login page

## 🔑 Default Login Credentials

- **Email**: `admin@example.com`
- **Password**: `Admin123!@#`
- **Role**: ADMIN

## ⚠️ Before Starting - Make Sure:

1. **Database is set up**:
   ```bash
   # If not done yet:
   psql -U postgres -c "CREATE DATABASE auth_framework;"
   cd backend
   npx sequelize-cli db:migrate
   npx sequelize-cli db:seed:all
   ```

2. **Database password is set** in `backend/.env`:
   ```
   DB_PASSWORD=your_password
   ```

3. **ML model is trained**:
   ```bash
   cd ml-service
   .\venv\Scripts\Activate.ps1
   python -m app.training.train_model
   ```

## 🐛 Troubleshooting

### Port Already in Use
If you see "port already in use" error:
- Close any existing instances
- Or kill the process using that port
- Windows: `netstat -ano | findstr :3000` then `taskkill /PID <pid> /F`

### Database Connection Error
- Check `backend/.env` has correct `DB_PASSWORD`
- Verify PostgreSQL is running
- Test connection: `psql -U postgres -d auth_framework`

### ML Service Not Starting
- Verify virtual environment is activated
- Check model exists: `ml-service/models/risk_model.pkl`
- If missing, train model first

### Frontend Not Loading
- Check backend is running (frontend needs API)
- Verify `npm install` was run in frontend folder
- Check browser console for errors

## 📊 Service Status

| Service | Port | URL | Status Check |
|---------|------|-----|--------------|
| Backend | 3000 | http://localhost:3000 | /health |
| ML Service | 8000 | http://localhost:8000 | /health |
| Frontend | 5173 | http://localhost:5173 | Open in browser |

## 🎯 Next Steps After Starting

1. **Open Frontend**: http://localhost:5173
2. **Login**: Use admin credentials
3. **Explore Features**:
   - Dashboard
   - Admin Panel (if admin)
   - Access Logs
   - ML Metrics
4. **Test MFA**: Login from incognito window to trigger MFA

## ✨ Tips

- **Keep all 3 terminals open** - services run continuously
- **Check terminal output** for errors
- **Backend logs** show OTP codes (development mode)
- **ML Service** loads model on startup
- **Frontend** auto-reloads on code changes

## 🛑 Stopping Services

- Press `Ctrl+C` in each terminal window
- Or close the terminal windows
- Or use `taskkill` command for each process

---

**Ready to go!** Run `START_PROJECT.bat` or start manually in 3 terminals. 🚀
