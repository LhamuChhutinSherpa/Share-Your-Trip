# Installation Verification Script for Share My Trip (Windows PowerShell)
# Run as Administrator: powershell -ExecutionPolicy Bypass -File verify-setup.ps1

Write-Host "======================================" -ForegroundColor Green
Write-Host "Share My Trip - Installation Verifier" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js is installed: $nodeVersion" -ForegroundColor Green
}
catch {
    Write-Host "✗ Node.js is NOT installed" -ForegroundColor Red
    Write-Host "  Download from: https://nodejs.org/" -ForegroundColor Yellow
}
Write-Host ""

# Check npm
Write-Host "Checking npm..." -ForegroundColor Cyan
try {
    $npmVersion = npm --version
    Write-Host "✓ npm is installed: v$npmVersion" -ForegroundColor Green
}
catch {
    Write-Host "✗ npm is NOT installed" -ForegroundColor Red
}
Write-Host ""

# Check MongoDB
Write-Host "Checking MongoDB..." -ForegroundColor Cyan
try {
    $mongoVersion = mongod --version
    Write-Host "✓ MongoDB is installed" -ForegroundColor Green
    Write-Host "  Version: $($mongoVersion.Split([Environment]::NewLine)[0])" -ForegroundColor Green
}
catch {
    Write-Host "✗ MongoDB is NOT installed" -ForegroundColor Red
    Write-Host "  Download from: https://www.mongodb.com/try/download/community" -ForegroundColor Yellow
}
Write-Host ""

# Check MongoDB Shell
Write-Host "Checking MongoDB Shell (mongosh)..." -ForegroundColor Cyan
try {
    mongosh --version | Out-Null
    Write-Host "✓ MongoDB Shell (mongosh) is installed" -ForegroundColor Green
}
catch {
    Write-Host "✗ MongoDB Shell (mongosh) is NOT installed" -ForegroundColor Red
}
Write-Host ""

# Check MongoDB Service
Write-Host "Checking MongoDB Service..." -ForegroundColor Cyan
try {
    $service = Get-Service -Name MongoDB -ErrorAction Stop
    if ($service.Status -eq "Running") {
        Write-Host "✓ MongoDB Service is installed and RUNNING" -ForegroundColor Green
    }
    else {
        Write-Host "⚠ MongoDB Service is installed but NOT RUNNING" -ForegroundColor Yellow
        Write-Host "  Start with: Start-Service MongoDB" -ForegroundColor Yellow
    }
}
catch {
    Write-Host "✗ MongoDB Service is NOT installed" -ForegroundColor Red
    Write-Host "  Install MongoDB from: https://www.mongodb.com/try/download/community" -ForegroundColor Yellow
}
Write-Host ""

# Check backend dependencies
Write-Host "Checking backend dependencies..." -ForegroundColor Cyan
if (Test-Path "server/node_modules") {
    Write-Host "✓ Backend dependencies are installed" -ForegroundColor Green
}
else {
    Write-Host "✗ Backend dependencies are NOT installed" -ForegroundColor Red
    Write-Host "  Run: cd server && npm install" -ForegroundColor Yellow
}
Write-Host ""

# Check frontend dependencies
Write-Host "Checking frontend dependencies..." -ForegroundColor Cyan
if (Test-Path "client/node_modules") {
    Write-Host "✓ Frontend dependencies are installed" -ForegroundColor Green
}
else {
    Write-Host "✗ Frontend dependencies are NOT installed" -ForegroundColor Red
    Write-Host "  Run: cd client && npm install" -ForegroundColor Yellow
}
Write-Host ""

# Check .env file
Write-Host "Checking backend .env file..." -ForegroundColor Cyan
if (Test-Path "server/.env") {
    Write-Host "✓ Backend .env file exists" -ForegroundColor Green
    
    $envContent = Get-Content "server/.env"
    if ($envContent -match "MONGODB_URI") {
        Write-Host "✓ MONGODB_URI is configured" -ForegroundColor Green
    }
    else {
        Write-Host "✗ MONGODB_URI is NOT configured in .env" -ForegroundColor Red
    }
    
    if ($envContent -match "JWT_SECRET") {
        Write-Host "✓ JWT_SECRET is configured" -ForegroundColor Green
    }
    else {
        Write-Host "✗ JWT_SECRET is NOT configured in .env" -ForegroundColor Red
    }
}
else {
    Write-Host "✗ Backend .env file does NOT exist" -ForegroundColor Red
    Write-Host "  Create it with sample values from DATABASE_SETUP.md" -ForegroundColor Yellow
}
Write-Host ""

# Check ports
Write-Host "Checking available ports..." -ForegroundColor Cyan
try {
    $port5000 = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
    if ($port5000) {
        Write-Host "✗ Port 5000 (Backend) is in use" -ForegroundColor Red
    }
    else {
        Write-Host "✓ Port 5000 (Backend) is available" -ForegroundColor Green
    }
    
    $port3000 = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
    if ($port3000) {
        Write-Host "✗ Port 3000 (Frontend) is in use" -ForegroundColor Red
    }
    else {
        Write-Host "✓ Port 3000 (Frontend) is available" -ForegroundColor Green
    }
    
    $port27017 = Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue
    if ($port27017) {
        Write-Host "✓ Port 27017 (MongoDB) is in use (MongoDB running)" -ForegroundColor Green
    }
    else {
        Write-Host "⚠ Port 27017 (MongoDB) is not in use (MongoDB may not be running)" -ForegroundColor Yellow
    }
}
catch {
    Write-Host "⚠ Could not check ports" -ForegroundColor Yellow
}
Write-Host ""

# Summary
Write-Host "======================================" -ForegroundColor Green
Write-Host "Verification Summary" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host ""
Write-Host "Required:" -ForegroundColor Cyan
Write-Host "  - Node.js v14 or higher" -ForegroundColor Yellow
Write-Host "  - npm" -ForegroundColor Yellow
Write-Host "  - MongoDB" -ForegroundColor Yellow
Write-Host ""
Write-Host "For Next Steps:" -ForegroundColor Cyan
Write-Host "  1. Ensure MongoDB is running (check status above)" -ForegroundColor Yellow
Write-Host "  2. Start backend:  cd server && npm run dev" -ForegroundColor Yellow
Write-Host "  3. Start frontend: cd client && npm start" -ForegroundColor Yellow
Write-Host ""
Write-Host "Documentation:" -ForegroundColor Cyan
Write-Host "  - Quick Start: cat QUICK_START.md" -ForegroundColor Yellow
Write-Host "  - Database Setup: cat DATABASE_SETUP.md" -ForegroundColor Yellow
Write-Host "  - Full Guide: cat README.md" -ForegroundColor Yellow
Write-Host ""

# Helper commands
Write-Host "Useful Commands:" -ForegroundColor Cyan
Write-Host "  Start MongoDB:  Start-Service MongoDB" -ForegroundColor Yellow
Write-Host "  Stop MongoDB:   Stop-Service MongoDB" -ForegroundColor Yellow
Write-Host "  Check MongoDB:  Get-Service MongoDB" -ForegroundColor Yellow
Write-Host ""
