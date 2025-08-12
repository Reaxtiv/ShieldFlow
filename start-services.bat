@echo off
echo === Starting ShieldFlow Services ===
echo.

echo 1. Checking PostgreSQL service...
sc query postgresql-x64-15 >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ PostgreSQL service not found
    echo Please install PostgreSQL and ensure it's running
    pause
    exit /b 1
)

echo ✅ PostgreSQL service found
echo Starting PostgreSQL service...
net start postgresql-x64-15

echo.
echo 2. Checking Redis...
netstat -an | findstr :6379 >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Redis not running on port 6379
    echo Please start Redis server
    pause
    exit /b 1
)

echo ✅ Redis is running
echo.
echo 3. Testing database connection...
cd /d %~dp0
cd backend
node test-db-connection.js

echo.
echo Services ready! You can now run:
echo npm run dev
pause
