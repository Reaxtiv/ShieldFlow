@echo off
echo === Fixing .env file ===
echo.

echo Checking current .env file...
if exist .env (
    echo .env file found
    echo Current content:
    type .env
    echo.
) else (
    echo .env file not found - creating new one
)

echo Creating/updating .env file with correct database configuration...
echo DATABASE_URL=postgresql://shieldflow_user:subvencion8@localhost:5432/shieldflow > .env
echo REDIS_URL=redis://localhost:6379 >> .env
echo PORT=3001 >> .env
echo JWT_SECRET=shieldflow-secret-key-2024 >> .env
echo NODE_ENV=development >> .env

echo.
echo .env file updated with:
type .env
echo.
echo Now run: start-services.bat
pause
