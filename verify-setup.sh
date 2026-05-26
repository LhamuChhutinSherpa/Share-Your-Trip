#!/bin/bash
# Installation Verification Script for Share My Trip
# Run this script to verify your installation

echo "======================================"
echo "Share My Trip - Installation Verifier"
echo "======================================"
echo ""

# Check Node.js
echo "Checking Node.js..."
if command -v node &> /dev/null; then
    node_version=$(node --version)
    echo "✓ Node.js is installed: $node_version"
else
    echo "✗ Node.js is NOT installed"
    echo "  Download from: https://nodejs.org/"
fi
echo ""

# Check npm
echo "Checking npm..."
if command -v npm &> /dev/null; then
    npm_version=$(npm --version)
    echo "✓ npm is installed: v$npm_version"
else
    echo "✗ npm is NOT installed"
fi
echo ""

# Check MongoDB
echo "Checking MongoDB..."
if command -v mongod &> /dev/null; then
    mongo_version=$(mongod --version | head -n 1)
    echo "✓ MongoDB is installed: $mongo_version"
else
    echo "✗ MongoDB is NOT installed"
    echo "  Download from: https://www.mongodb.com/try/download/community"
fi
echo ""

# Check MongoDB Shell
echo "Checking MongoDB Shell (mongosh)..."
if command -v mongosh &> /dev/null; then
    echo "✓ MongoDB Shell (mongosh) is installed"
else
    echo "✗ MongoDB Shell (mongosh) is NOT installed"
    echo "  It should be installed with MongoDB Community"
fi
echo ""

# Check MongoDB Service (Windows only)
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    echo "Checking MongoDB Service (Windows)..."
    if sc query MongoDB &> /dev/null; then
        echo "✓ MongoDB Service is registered"
    else
        echo "✗ MongoDB Service is NOT registered"
    fi
    echo ""
fi

# Check if MongoDB is running (Linux/macOS)
if [[ "$OSTYPE" == "linux-gnu"* || "$OSTYPE" == "darwin"* ]]; then
    echo "Checking if MongoDB is running..."
    if pgrep -x "mongod" > /dev/null; then
        echo "✓ MongoDB is running"
    else
        echo "✗ MongoDB is NOT running"
        echo "  Start with: sudo systemctl start mongod (Linux) or brew services start mongodb-community (macOS)"
    fi
    echo ""
fi

# Check backend dependencies
echo "Checking backend dependencies..."
if [ -d "server/node_modules" ]; then
    echo "✓ Backend dependencies are installed"
else
    echo "✗ Backend dependencies are NOT installed"
    echo "  Run: cd server && npm install"
fi
echo ""

# Check frontend dependencies
echo "Checking frontend dependencies..."
if [ -d "client/node_modules" ]; then
    echo "✓ Frontend dependencies are installed"
else
    echo "✗ Frontend dependencies are NOT installed"
    echo "  Run: cd client && npm install"
fi
echo ""

# Check .env file
echo "Checking backend .env file..."
if [ -f "server/.env" ]; then
    echo "✓ Backend .env file exists"
    if grep -q "MONGODB_URI" server/.env; then
        echo "✓ MONGODB_URI is configured"
    else
        echo "✗ MONGODB_URI is NOT configured in .env"
    fi
    if grep -q "JWT_SECRET" server/.env; then
        echo "✓ JWT_SECRET is configured"
    else
        echo "✗ JWT_SECRET is NOT configured in .env"
    fi
else
    echo "✗ Backend .env file does NOT exist"
    echo "  Create it with: cd server && echo 'MONGODB_URI=mongodb://localhost:27017/share-my-trip' > .env"
fi
echo ""

# Check ports
echo "Checking available ports..."
if command -v netstat &> /dev/null || command -v ss &> /dev/null; then
    if netstat -tuln 2>/dev/null | grep -q ":5000" || ss -tuln 2>/dev/null | grep -q ":5000"; then
        echo "✗ Port 5000 (Backend) is in use"
    else
        echo "✓ Port 5000 (Backend) is available"
    fi
    
    if netstat -tuln 2>/dev/null | grep -q ":3000" || ss -tuln 2>/dev/null | grep -q ":3000"; then
        echo "✗ Port 3000 (Frontend) is in use"
    else
        echo "✓ Port 3000 (Frontend) is available"
    fi
    
    if netstat -tuln 2>/dev/null | grep -q ":27017" || ss -tuln 2>/dev/null | grep -q ":27017"; then
        echo "✓ Port 27017 (MongoDB) is in use"
    else
        echo "✗ Port 27017 (MongoDB) is not in use (MongoDB may not be running)"
    fi
else
    echo "⚠ Could not check ports (netstat/ss not available)"
fi
echo ""

# Summary
echo "======================================"
echo "Verification Summary"
echo "======================================"
echo ""
echo "Required:"
echo "  - Node.js v14 or higher"
echo "  - npm"
echo "  - MongoDB"
echo ""
echo "For Next Steps:"
echo "  1. Start MongoDB"
echo "  2. Start backend:  cd server && npm run dev"
echo "  3. Start frontend: cd client && npm start"
echo ""
echo "Documentation:"
echo "  - Quick Start: cat QUICK_START.md"
echo "  - Database Setup: cat DATABASE_SETUP.md"
echo "  - Full Guide: cat README.md"
echo ""
