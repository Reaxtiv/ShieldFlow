# Database Setup Guide for ShieldFlow Backend

## Prerequisites

1. **PostgreSQL Installation**
   - Download and install PostgreSQL from https://www.postgresql.org/download/
   - Default port: 5432
   - Remember your postgres user password during installation

2. **Redis Installation** (for Bull queue)
   - Download Redis for Windows from https://github.com/tporadowski/redis/releases
   - Or use WSL2 with Redis

## Environment Configuration

Create a `.env` file in the root directory (c:/Users/gines/ShieldFlow/) with:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/shieldflow
DB_PASSWORD=your_postgres_password

# Application Configuration
PORT=3001
NODE_ENV=development

# Redis Configuration
REDIS_URL=redis://localhost:6379
```

## Database Setup Steps

1. **Start PostgreSQL Service**
   ```bash
   # Check if PostgreSQL is running
   netstat -an | findstr 5432
   
   # Start PostgreSQL service (Windows)
   net start postgresql-x64-15
   ```

2. **Create Database**
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE shieldflow;
   \q
   ```

3. **Start Redis**
   ```bash
   # Start Redis server
   redis-server
   ```

4. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

5. **Run the Application**
   ```bash
   npm run dev
   ```

## Troubleshooting

### PostgreSQL Connection Issues
- Ensure PostgreSQL service is running: `services.msc` → PostgreSQL
- Check firewall settings for port 5432
- Verify credentials in .env file

### Redis Connection Issues
- Ensure Redis is running on port 6379
- Check Redis service status

### Environment Variables Not Loading
- Ensure .env file is in the root directory (c:/Users/gines/ShieldFlow/)
- Restart the application after creating .env file
