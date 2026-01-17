# PostgreSQL Setup Guide

This guide will help you connect PostgreSQL to your project.

## Prerequisites

1. **PostgreSQL installed** on your system
   - Download from: https://www.postgresql.org/download/
   - Or use: `winget install PostgreSQL.PostgreSQL` (Windows)
   - Verify installation: `psql --version`

2. **PostgreSQL service running**
   - Windows: Check Services app or run `pg_ctl status`
   - The service should be running automatically after installation

## Step 1: Create PostgreSQL Database

### Option A: Using psql Command Line
```bash
# Connect to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE auth_framework;

# Exit psql
\q
```

### Option B: Using createdb Command
```bash
createdb -U postgres auth_framework
```

### Option C: Using pgAdmin (GUI)
1. Open pgAdmin
2. Right-click on "Databases"
3. Select "Create" → "Database"
4. Name: `auth_framework`
5. Click "Save"

## Step 2: Create .env File

Create a file named `.env` in the `backend` directory with the following content:

```env
# Node Environment
NODE_ENV=development
PORT=3000

# PostgreSQL Database Configuration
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

**⚠️ IMPORTANT:** Replace `your_postgres_password_here` with your actual PostgreSQL password!

### Finding Your PostgreSQL Password

If you don't remember your PostgreSQL password:

**Windows:**
- Default user is usually `postgres`
- If you set a password during installation, use that
- If you forgot it, you may need to reset it:
  1. Open `pg_hba.conf` (usually in `C:\Program Files\PostgreSQL\<version>\data\`)
  2. Change `md5` to `trust` for local connections
  3. Restart PostgreSQL service
  4. Connect without password: `psql -U postgres`
  5. Change password: `ALTER USER postgres WITH PASSWORD 'newpassword';`
  6. Change `pg_hba.conf` back to `md5`
  7. Restart PostgreSQL service

**Linux/Mac:**
- Similar process, but `pg_hba.conf` location varies
- Usually in `/etc/postgresql/<version>/main/pg_hba.conf` or `/usr/local/var/postgres/pg_hba.conf`

## Step 3: Test Database Connection

### Test using psql:
```bash
psql -U postgres -d auth_framework
```

If successful, you'll see:
```
psql (14.x)
Type "help" for help.

auth_framework=#
```

### Test using Node.js:
```bash
cd backend
npm install
node -e "require('dotenv').config(); const { sequelize } = require('./src/models'); sequelize.authenticate().then(() => { console.log('✅ Database connection successful!'); process.exit(0); }).catch(err => { console.error('❌ Database connection failed:', err.message); process.exit(1); });"
```

## Step 4: Run Database Migrations

After creating the database and `.env` file:

```bash
cd backend
npx sequelize-cli db:migrate
```

This will create all necessary tables in your database.

## Step 5: Seed Initial Data

Run the seeders to create initial roles, permissions, and admin user:

```bash
cd backend
npx sequelize-cli db:seed:all
```

This creates:
- Default roles (ADMIN, MANAGER, USER, GUEST)
- Permissions for various resources
- Admin user: `admin@example.com` / `Admin123!@#`

## Step 6: Start the Backend Server

```bash
cd backend
npm run dev
```

You should see:
```
Database connection established
Server running on port 3000
Environment: development
```

## Troubleshooting

### Error: "password authentication failed"
- **Solution**: Check your `DB_PASSWORD` in `.env` file
- Verify password: `psql -U postgres -d auth_framework`

### Error: "database does not exist"
- **Solution**: Create the database (see Step 1)
- Verify: `psql -U postgres -l` (lists all databases)

### Error: "connection refused"
- **Solution**: Ensure PostgreSQL service is running
- Windows: Check Services app, look for "postgresql-x64-XX"
- Start service: `net start postgresql-x64-XX` (Windows) or `sudo service postgresql start` (Linux)

### Error: "port 5432 is already in use"
- **Solution**: Another PostgreSQL instance might be running
- Check: `netstat -an | findstr 5432` (Windows) or `lsof -i :5432` (Linux/Mac)
- Stop conflicting service or change `DB_PORT` in `.env`

### Error: "relation does not exist"
- **Solution**: Run migrations: `npx sequelize-cli db:migrate`
- Check migrations ran: `psql -U postgres -d auth_framework -c "\dt"`

### Error: "permission denied"
- **Solution**: Ensure your PostgreSQL user has necessary permissions
- Grant permissions: `GRANT ALL PRIVILEGES ON DATABASE auth_framework TO postgres;`

## Connection String Format (Alternative)

If you prefer using a connection string instead of individual variables, you can modify `backend/config/database.js` to support `DATABASE_URL`:

```javascript
// Example connection string format:
// postgresql://username:password@host:port/database
```

However, the current setup uses individual environment variables which is more flexible and secure.

## Production Considerations

For production environments:

1. **Use strong passwords**: Generate secure passwords for database users
2. **Enable SSL**: Already configured in `database.js` for production
3. **Use connection pooling**: Consider adding pool configuration
4. **Backup regularly**: Set up automated database backups
5. **Monitor connections**: Track database performance and connections
6. **Restrict access**: Use firewall rules to limit database access

## Next Steps

After successful database setup:

1. ✅ Database created
2. ✅ `.env` file configured
3. ✅ Migrations run
4. ✅ Seeders run
5. ✅ Backend server started
6. 🚀 Start ML service and Frontend
7. 🎉 Access application at http://localhost:5173

## Additional Resources

- PostgreSQL Documentation: https://www.postgresql.org/docs/
- Sequelize Documentation: https://sequelize.org/docs/v6/
- Node.js PostgreSQL Driver: https://node-postgres.com/

