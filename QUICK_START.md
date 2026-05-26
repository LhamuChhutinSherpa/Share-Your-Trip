# Quick Start Guide

Get your Share My Trip application up and running in 5 minutes!

## Prerequisites
- Node.js (v14+) installed
- MongoDB installed and running

## Quick Start Steps

### 1. MongoDB Setup (One-time)

**Windows (PowerShell - as Administrator):**
```powershell
# MongoDB should be running automatically as a service
# Verify it's running:
Get-Service MongoDB

# Open MongoDB Shell
mongosh

# Create database
use share-my-trip
```

Then exit the shell (Ctrl+C) and continue.

**Linux/macOS:**
```bash
brew services start mongodb-community  # macOS
sudo systemctl start mongod            # Linux

# Open shell
mongosh
use share-my-trip
# Exit with Ctrl+C
```

### 2. Backend Setup

**PowerShell / Terminal:**
```powershell
cd server
npm install
npm run dev
```

You should see:
```
Server is running on port 5000
MongoDB connected
```

**Keep this terminal open!**

### 3. Frontend Setup (New Terminal/PowerShell)

```powershell
cd client
npm install
npm start
```

Browser will open automatically at `http://localhost:3000`

## Testing the Application

### 1. Register a New User
- Click "Sign Up" or go to `/register`
- Fill in: Name, Email, Password
- Click "Sign Up"

### 2. Create a Trip
- Click "Create New Trip"
- Fill in:
  - Trip Title
  - Description
  - Start and End Dates
  - Location
- Click "Create Trip"

### 3. Add Itinerary
- In trip details, scroll to "Itinerary" section
- Fill in:
  - Day number
  - Day title
  - Description
  - Activities (comma-separated)
- Click "Add to Itinerary"

### 4. View Public Trips
- Go to home page (click "Share My Trip" logo)
- See all public trips created by users

## Default Configuration

**Backend (.env):**
```
MONGODB_URI=mongodb://localhost:27017/share-my-trip
JWT_SECRET=your_jwt_secret_key_here_change_in_production
PORT=5000
NODE_ENV=development
```

**Frontend:**
- Proxy set to `http://localhost:5000`

## Project URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Docs**: See [server/README.md](server/README.md)

## File Structure

```
share-my-trip/
├── client/              # React app
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api/
│   │   └── styles/
│   ├── public/
│   └── package.json
├── server/              # Express backend
│   ├── models/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── server.js
│   └── package.json
├── README.md
├── DATABASE_SETUP.md
└── QUICK_START.md (this file)
```

## Common Commands

**Backend:**
```bash
cd server
npm run dev      # Development with auto-reload
npm start        # Production
npm install      # Install dependencies
```

**Frontend:**
```bash
cd client
npm start        # Start dev server
npm run build    # Build for production
npm install      # Install dependencies
```

## Stopping the Servers

- **Frontend**: Press `Ctrl+C` in the terminal
- **Backend**: Press `Ctrl+C` in the terminal
- **MongoDB**: Leave running (Windows Service)

## Reset the Application

If you want to start fresh:

```powershell
# Open MongoDB shell
mongosh

# Drop the database
use share-my-trip
db.dropDatabase()

# Exit
exit
```

Then register as a new user and create fresh trips.

## Troubleshooting

### "Cannot find module" error
```powershell
# Delete node_modules and reinstall
rm -r node_modules
npm install
```

### "Port 5000 already in use"
```powershell
# Find process on port 5000
netstat -ano | findstr :5000

# Kill it (replace PID with the actual number)
taskkill /PID <PID> /F
```

### MongoDB connection failed
- Ensure MongoDB service is running: `Get-Service MongoDB` (Windows)
- Check connection string in `.env`
- Verify port 27017 is accessible

### Frontend won't load
- Check backend server is running (should show "MongoDB connected")
- Clear browser cache (Ctrl+F5)
- Check browser console for errors

## Next Steps

1. **Customize**: Modify colors and styling in `client/src/styles/`
2. **Add Features**: Create new components in `client/src/components/`
3. **Extend API**: Add endpoints in `server/routes/`
4. **Deploy**: Use Heroku, AWS, or similar platforms

## Documentation

- **Main README**: [README.md](README.md) - Full documentation
- **Database Setup**: [DATABASE_SETUP.md](DATABASE_SETUP.md) - MongoDB setup details
- **Backend API**: [server/README.md](server/README.md) - API endpoints
- **Frontend**: [client/README.md](client/README.md) - Frontend details

## Support

For issues:
1. Check the troubleshooting section
2. Review the main README.md
3. Check browser console for errors
4. Check server logs in terminal

## Features Implemented

✅ User Registration & Login
✅ JWT Authentication
✅ Create/Edit/Delete Trips
✅ Trip Itinerary Management
✅ Public/Private Trip Sharing
✅ User Profiles
✅ Trip Details View
✅ Responsive Design
✅ Error Handling
✅ Protected Routes

Enjoy sharing your trips! 🌍✈️
