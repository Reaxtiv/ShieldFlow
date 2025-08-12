const { Pool } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

console.log('=== Database Connection Test ===');
console.log('Environment variables loaded:');
console.log('- DATABASE_URL:', process.env.DATABASE_URL || 'Not set');
console.log('- DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'Not set');
console.log('- NODE_ENV:', process.env.NODE_ENV || 'Not set');

const testConnection = async () => {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set in .env file');
    console.log('Please create a .env file in the root directory with:');
    console.log('DATABASE_URL=postgresql://postgres:your_password@localhost:5432/shieldflow');
    console.log('DB_PASSWORD=your_postgres_password');
    return;
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    password: process.env.DB_PASSWORD ? String(process.env.DB_PASSWORD) : undefined,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    console.log('🔄 Testing database connection...');
    const client = await pool.connect();
    
    console.log('✅ Database connection successful!');
    
    // Test basic query
    const result = await client.query('SELECT NOW()');
    console.log('✅ Database query successful:', result.rows[0]);
    
    // Check if database exists
    const dbResult = await client.query(
      "SELECT datname FROM pg_database WHERE datname = 'shieldflow'"
    );
    
    if (dbResult.rows.length > 0) {
      console.log('✅ shieldflow database exists');
    } else {
      console.log('⚠️  shieldflow database does not exist');
      console.log('Please create the database: CREATE DATABASE shieldflow;');
    }
    
    client.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('🔧 PostgreSQL server is not running or not accessible');
      console.log('Solutions:');
      console.log('1. Start PostgreSQL service: net start postgresql-x64-15');
      console.log('2. Check if PostgreSQL is installed and running on port 5432');
      console.log('3. Check firewall settings');
    } else if (error.code === '28P01') {
      console.log('🔧 Authentication failed - check your password');
    } else if (error.code === '3D000') {
      console.log('🔧 Database does not exist - create it with:');
      console.log('   CREATE DATABASE shieldflow;');
    }
  } finally {
    await pool.end();
  }
};

testConnection();
