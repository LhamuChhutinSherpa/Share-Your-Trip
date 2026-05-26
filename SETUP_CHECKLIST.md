# Setup Checklist

Complete this checklist to ensure everything is properly set up.

## Prerequisites

- [ ] Node.js v14+ installed (`node --version`)
- [ ] npm or yarn installed (`npm --version`)
- [ ] MongoDB installed (`mongod --version`)
- [ ] Git installed (optional, `git --version`)

## MongoDB Setup

- [ ] MongoDB service is running
  - Windows: `Get-Service MongoDB` shows "Running"
  - Linux: `sudo systemctl status mongod` shows "active"
  - macOS: `brew services list` shows mongodb-community as started

- [ ] MongoDB shell can connect
  - Run: `mongosh`
  - Should show: `test>`
  - Exit with: `exit`

- [ ] Database created
  - Run: `mongosh`
  - Run: `use share-my-trip`
  - Should show: `switched to db share-my-trip`

## Backend Setup

- [ ] Navigate to server directory
  - `cd share-my-trip/server`

- [ ] Dependencies installed
  - Run: `npm install`
  - Should complete without errors

- [ ] Environment file created
  - File exists: `server/.env`
  - Contains: `MONGODB_URI`, `JWT_SECRET`, `PORT`, `NODE_ENV`

- [ ] Server starts successfully
  - Run: `npm run dev`
  - Should show:
    ```
    Server is running on port 5000
    MongoDB connected
    ```
  - Port 5000 is accessible
  - Ctrl+C to stop server

## Frontend Setup

- [ ] Navigate to client directory
  - `cd share-my-trip/client`

- [ ] Dependencies installed
  - Run: `npm install`
  - Should complete without errors

- [ ] Environment configured
  - `package.json` contains: `"proxy": "http://localhost:5000"`

- [ ] Frontend starts successfully
  - Run: `npm start`
  - Browser opens to `http://localhost:3000`
  - Shows home page
  - Ctrl+C to stop server

## Integration Test

- [ ] Both servers running simultaneously
  - Backend running on port 5000
  - Frontend running on port 3000
  - Both terminal windows open

- [ ] User Registration works
  - Navigate to `/register`
  - Fill in form with test data
  - Click "Sign Up"
  - Should redirect to `/dashboard`
  - Token stored in localStorage

- [ ] User Dashboard works
  - Should see "My Trips" heading
  - "Create New Trip" button visible
  - User name displayed in top right
  - No trips shown initially

- [ ] Create Trip works
  - Click "Create New Trip"
  - Fill in all fields
  - Toggle public/private
  - Click "Create Trip"
  - Redirected to trip details page
  - Trip information displayed

- [ ] Add Itinerary works
  - In trip details page
  - Fill in itinerary form
  - Click "Add to Itinerary"
  - Itinerary appears on page

- [ ] Logout works
  - Click "Logout" in top right
  - Redirected to login page
  - Token removed from localStorage

- [ ] Login works
  - Register a test user (if not done)
  - Logout
  - Click "Login"
  - Enter email and password
  - Click "Login"
  - Should see dashboard with created trips

## API Testing (Optional)

- [ ] API Health Check
  - Open browser or Postman
  - GET: `http://localhost:5000/api/health`
  - Should return: `{"message": "Server is running"}`

- [ ] Register Endpoint
  - POST: `http://localhost:5000/api/auth/register`
  - Body: `{"name": "Test", "email": "test@example.com", "password": "test123"}`
  - Should return: token and user data

- [ ] Login Endpoint
  - POST: `http://localhost:5000/api/auth/login`
  - Body: `{"email": "test@example.com", "password": "test123"}`
  - Should return: token and user data

## Deployment Preparation

- [ ] README.md reviewed and accurate
- [ ] DATABASE_SETUP.md includes all necessary steps
- [ ] QUICK_START.md is clear and helpful
- [ ] All environment variables documented
- [ ] Error handling works properly
- [ ] No sensitive data in version control

## Security Checklist

- [ ] JWT_SECRET changed from default
- [ ] Password hashing implemented (bcryptjs)
- [ ] Protected routes require authentication
- [ ] CORS configured properly
- [ ] Input validation implemented
- [ ] No console.log statements with sensitive data

## Performance Checklist

- [ ] API response times are fast (< 1 second)
- [ ] No unnecessary database queries
- [ ] Indexes created for frequently queried fields
- [ ] Pagination possible for large datasets
- [ ] No memory leaks in backend

## Final Verification

- [ ] Application works with new user (full workflow)
- [ ] Database persists data after restart
- [ ] No errors in browser console
- [ ] No errors in server terminal
- [ ] All features working as expected

## Deployment Steps (When Ready)

- [ ] Frontend built: `npm run build`
- [ ] Backend environment variables set on server
- [ ] MongoDB Atlas connection string configured (if cloud)
- [ ] Frontend hosted (Vercel, Netlify, etc.)
- [ ] Backend hosted (Heroku, AWS, etc.)
- [ ] Domain configured
- [ ] SSL certificate installed
- [ ] Backups configured

## Troubleshooting Guide

If any step fails, refer to:

1. **README.md** - Main documentation
2. **DATABASE_SETUP.md** - Database-specific issues
3. **QUICK_START.md** - Common problems
4. **server/README.md** - Backend issues
5. **client/README.md** - Frontend issues

## Success Criteria

You're ready to use the application when:

✅ All checkboxes above are checked
✅ Can register a new user
✅ Can create a trip
✅ Can add itinerary items
✅ Can view trips in dashboard
✅ Can logout and login
✅ No errors in console
✅ Application is responsive

## Next Steps

- [ ] Customize colors and branding
- [ ] Add additional features
- [ ] Deploy to production
- [ ] Set up continuous integration
- [ ] Monitor application performance
- [ ] Gather user feedback

---

**Last Updated**: January 21, 2026
**Version**: 1.0.0
