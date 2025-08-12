const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const { Pool } = require('pg');
const Redis = require('redis');
const Queue = require('bull');
const path = require('path');
const fs = require('fs');

// Load environment variables FIRST - try multiple possible locations
const envPaths = [
  path.join(__dirname, '..', '.env'),
  path.join(__dirname, '.env'),
  path.join(process.cwd(), '.env')
];

let envLoaded = false;
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    console.log('✅ Environment variables loaded from:', envPath);
    envLoaded = true;
    break;
  }
}

if (!envLoaded) {
  console.log('❌ .env file not found in expected locations');
}

console.log('DATABASE_URL:', process.env.DATABASE_URL ? '***' : 'Not set');
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'Not set');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const { initDB } = require('./config/database');

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  password: process.env.DB_PASSWORD ? String(process.env.DB_PASSWORD) : undefined,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Redis connection
const redisClient = Redis.createClient({
  url: process.env.REDIS_URL
});

// Test runner queue
const testQueue = new Queue('test-runner', {
  redis: {
    port: 6379,
    host: 'localhost'
  }
});

// Routes
// Removed auth routes to disable authentication and allow public access
// app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/apps', require('./routes/appRoutes'));
app.use('/api/tests', require('./routes/testRoutes'));
app.use('/api/runs', require('./routes/runRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Initialize database tables before starting server
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });

module.exports = app;
