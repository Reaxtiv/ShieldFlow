@echo off
echo === ShieldFlow Backend Setup ===
echo.

echo Checking for required services...
echo.

echo 1. Checking PostgreSQL...
sc query postgresql-x64-15 >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ PostgreSQL service not found
    echo Please install PostgreSQL from https://www.postgresql.org/download/
    pause
    exit /b 1
)
echo ✅ PostgreSQL service found

echo.
echo 2. Checking Redis...
netstat -an | findstr :6379 >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Redis not running on port 6379
    echo Please install Redis or start Redis server
    pause
    exit /b 1
)
echo ✅ Redis is running

echo.
echo 3. Checking .env file...
if exist "..\..\.env" (
    echo ✅ .env file found
) else (
    echo ❌ .env file not found
    echo Creating .env file template...
    echo DATABASE_URL=postgresql://postgres:your_password@localhost:5432/shieldflow > ..\.env
    echo DB_PASSWORD=your_postgres_password >> ..\.env
    echo PORT=3001 >> ..\.env
    echo NODE_ENV=development >> ..\.env
    echo REDIS_URL=redis://localhost:6379 >> ..\.env
    echo ✅ .env file created - please update with your actual credentials
)

echo.
echo Setup complete! Please:
echo 1. Update the .env file with your actual PostgreSQL password
echo 2. Run: npm run dev
pause
