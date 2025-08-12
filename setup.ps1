<#
.SYNOPSIS
PowerShell script to set up the Codemend application
#>

Write-Host "Starting Codemend application setup..." -ForegroundColor Green

# 1. PostgreSQL Configuration
Write-Host "`nChecking PostgreSQL connection..." -ForegroundColor Yellow
try {
    $env:PGPASSWORD = "password"
    $connectionTest = psql -h localhost -U postgres -d postgres -c "SELECT 1" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "PostgreSQL is running" -ForegroundColor Green
    } else {
        Write-Host "PostgreSQL is not running. Please start PostgreSQL service first." -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "PostgreSQL connection test failed. Please ensure PostgreSQL is installed and running." -ForegroundColor Red
    exit 1
}

# Create database
Write-Host "`nCreating database..." -ForegroundColor Yellow
psql -h localhost -U postgres -c "CREATE DATABASE codemend;" 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "Database created successfully" -ForegroundColor Green
} else {
    Write-Host "Database already exists or creation failed" -ForegroundColor Yellow
}

# Create tables using SQL file
Write-Host "`nCreating database tables..." -ForegroundColor Yellow
$sqlCommands = @"
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    stripe_customer_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS apps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    name VARCHAR(255) NOT NULL,
    bubble_app_url VARCHAR(500) NOT NULL,
    bubble_api_token_encrypted TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app_id UUID REFERENCES apps(id),
    name VARCHAR(255) NOT NULL,
    schedule_cron VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_id UUID REFERENCES tests(id),
    order_index INTEGER NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    url VARCHAR(500),
    selector VARCHAR(500),
    value TEXT,
    timeout INTEGER DEFAULT 30000
);

CREATE TABLE IF NOT EXISTS runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_id UUID REFERENCES tests(id),
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    status VARCHAR(50),
    error_message TEXT,
    duration_ms INTEGER
);

CREATE TABLE IF NOT EXISTS screenshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID REFERENCES runs(id),
    step_id UUID REFERENCES steps(id),
    type VARCHAR(50),
    s3_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id UUID REFERENCES runs(id),
    user_notified BOOLEAN DEFAULT FALSE,
    channel VARCHAR(50),
    payload JSONB
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_apps_user_id ON apps(user_id);
CREATE INDEX IF NOT EXISTS idx_tests_app_id ON tests(app_id);
CREATE INDEX IF NOT EXISTS idx_runs_test_id ON runs(test_id);
CREATE INDEX IF NOT EXISTS idx_screenshots_run_id ON screenshots(run_id);
"@

# Save SQL to temporary file and execute
$tempFile = [System.IO.Path]::GetTempFileName()
$sqlCommands | Out-File -FilePath $tempFile -Encoding utf8
psql -h localhost -U postgres -d codemend -f $tempFile
Remove-Item $tempFile

if ($LASTEXITCODE -eq 0) {
    Write-Host "Database tables created successfully" -ForegroundColor Green
} else {
    Write-Host "Database tables creation failed" -ForegroundColor Red
    exit 1
}

# 2. Redis Configuration
Write-Host "`nChecking Redis connection..." -ForegroundColor Yellow
try {
    $redisTest = redis-cli ping 2>$null
    if ($redisTest -eq "PONG") {
        Write-Host "Redis is running" -ForegroundColor Green
    } else {
        Write-Host "Redis is not running. Please start Redis service first." -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "Redis connection test failed. Please ensure Redis is installed and running." -ForegroundColor Red
    exit 1
}

# Initialize Redis queue
Write-Host "`nSetting up Redis test queue..." -ForegroundColor Yellow
redis-cli DEL test-runner 2>$null

# 3. Completion
Write-Host "`nSetup completed successfully!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Copy .env.example to .env and update with your actual values"
Write-Host "2. Start the backend server: cd backend && npm run dev"
Write-Host "3. Start the client: cd client && npm start"
Write-Host "4. Access the application at http://localhost:3000"