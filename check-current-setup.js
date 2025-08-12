const fs = require('fs');
const path = require('path');

console.log('=== Current Setup Check ===');
console.log('Working directory:', __dirname);

// Check if .env exists
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('✅ .env file exists');
  
  // Read .env file safely (without exposing sensitive data)
  const envContent = fs.readFileSync(envPath, 'utf8');
  const lines = envContent.split('\n');
  
  console.log('Environment variables found:');
  lines.forEach(line => {
    if (line.trim() && !line.startsWith('#')) {
      const [key, ...valueParts] = line.split('=');
      const keyName = key.trim();
      const hasValue = valueParts.join('=').trim().length > 0;
      
      if (keyName.includes('PASSWORD') || keyName.includes('SECRET')) {
        console.log(`- ${keyName}: ${hasValue ? '***' : 'Not set'}`);
      } else {
        console.log(`- ${keyName}: ${hasValue ? 'Set' : 'Not set'}`);
      }
    }
  });
} else {
  console.log('❌ .env file not found');
}

// Check if PostgreSQL is likely running
const { exec } = require('child_process');
exec('netstat -an | findstr :5432', (error, stdout, stderr) => {
  if (stdout && stdout.includes('5432')) {
    console.log('✅ Port 5432 is in use (PostgreSQL likely running)');
  } else {
    console.log('❌ Port 5432 not found (PostgreSQL may not be running)');
  }
});

console.log('\nTo test your database connection:');
console.log('cd backend && node test-db-connection.js');
