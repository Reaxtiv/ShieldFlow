# 🚀 ShieldFlow - Professional README

![ShieldFlow Logo](client/src/assets/images/logo.png)

## 🎯 What is ShieldFlow?

**ShieldFlow** is the automated testing platform **specifically designed for Bubble.io applications**. It enables non-technical Bubble creators to run automated tests on their Bubble apps without writing any code.

## 🌟 Key Features

- ✅ **100% No-Code**: Automated testing without programming
- 🎯 **Bubble-Specific**: Exclusively designed for Bubble.io apps
- 🔍 **Visual Testing**: Screenshots and detailed reports
- 📊 **24/7 Monitoring**: Continuous app surveillance
- 🔔 **Smart Alerts**: Notifications when tests fail

## 🚀 Quick Start

### 1. Installation (PowerShell)
```powershell
# Install backend dependencies
cd backend
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Setup
```powershell
# Copy environment template
Copy-Item .env.example .env

# Edit .env with your values
notepad .env
```

### 3. Database Configuration
```powershell
# Option 1: Local PostgreSQL
DATABASE_URL=postgresql://username:password@localhost:5432/shieldflow

# Option 2: Supabase (recommended)
DATABASE_URL=postgresql://username:password@db.supabase.co:5432/postgres
```

### 4. Start Servers
```powershell
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd client && npm start
```

## 🎯 Application Access

- **Backend API**: http://localhost:3001
- **Frontend**: http://localhost:3000

## 📋 Project Structure

```
ShieldFlow/
├── backend/          # API and server logic
├── client/           # User interface
├── config/           # Configurations
├── controllers/      # Business logic
├── middleware/       # Security middleware
└── routes/           # API endpoints
```

## 🔧 Environment Variables

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/shieldflow
REDIS_URL=redis://localhost:6379

# Server
PORT=3001
JWT_SECRET=your-secret-key

# AWS (optional)
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_S3_BUCKET=shieldflow-screenshots
```

## 🚀 Development Commands

```powershell
# Install everything
npm run install-all

# Development
npm run dev

# Production
npm start
```

## 🛠️ Troubleshooting

### PostgreSQL
```powershell
# Check status
Get-Service postgresql-x64-13

# Start service
Start-Service postgresql-x64-13
```

### Redis
```powershell
# Check status
Get-Service redis

# Start service
Start-Service redis
```

## 📞 Support

For issues or questions, check the troubleshooting section or create an issue in the repository.
