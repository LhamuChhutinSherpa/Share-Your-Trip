# Admin Panel Setup Guide

## Overview
A complete admin panel has been created for the Share My Trip application, allowing administrators to manage users and their trips.

## Admin Credentials
- **Email**: `sth.aryan07@gmail.com`
- **Password**: `Lhamu123`

These credentials are automatically created when the server starts for the first time.

## Features

### 1. Admin Login Page
- **Route**: `/admin/login`
- **Access**: Available from the home page for non-logged-in users
- **Features**:
  - Pre-populated credentials for easy access
  - Admin-only login validation
  - Secure token-based authentication

### 2. Admin Dashboard
- **Route**: `/admin/dashboard` (Protected)
- **Main Features**:
  - **Statistics Panel**: Shows total users, total trips, and number of admin accounts
  - **Users Table**: Displays all registered users with:
    - User name and email
    - User role (Admin/User)
    - Account creation date
    - Action buttons to view trips
  - **Search Functionality**: Filter users by name or email in real-time

### 3. User Details Page
- **Route**: `/admin/user/:userId` (Protected)
- **Features**:
  - **User Information Section**: Displays:
    - User name and email
    - User role (Admin/User)
    - Member since date
  - **Trips Section**: Shows all trips created by the user with:
    - Trip title and cover image
    - Location and description
    - Start and end dates
    - Privacy status (Public/Private)
    - Number of itinerary days
    - **Delete Button**: Allows admin to permanently delete any trip

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login (returns `isAdmin` flag)
- `GET /api/auth/profile` - Get user profile with admin status

### Admin Routes (Require Admin Authentication)
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:userId/trips` - Get specific user's trips
- `DELETE /api/admin/trips/:tripId` - Delete a trip as admin
- `GET /api/admin/stats` - Get admin statistics (total users, trips, admins)

## Server-Side Implementation

### Models
**User Model** - Added `isAdmin` field:
```javascript
isAdmin: {
  type: Boolean,
  default: false
}
```

### Middleware
**adminMiddleware.js** - Verifies token and checks for admin privileges:
- Validates JWT token
- Checks `isAdmin` flag in token payload
- Denies access with 403 error if not admin

### Controllers
**adminController.js** - Handles admin operations:
- `getAllUsers()` - Fetches all users without passwords
- `getUserTrips()` - Gets user info and their trips
- `deleteTripAsAdmin()` - Deletes any trip (not restricted by userId)
- `getAdminStats()` - Provides dashboard statistics

### Routes
**adminRoutes.js** - Protected routes for admin operations:
```
GET    /admin/users
GET    /admin/users/:userId/trips
DELETE /admin/trips/:tripId
GET    /admin/stats
```

### Server Setup
- Automatic admin user creation on server startup
- Graceful handling of existing admin accounts
- Admin account upgrade for existing users

## Client-Side Implementation

### Components

#### AdminLogin.js
- Pure authentication component
- Handles admin-only login validation
- Stores admin status in localStorage
- Redirects to admin dashboard on success

#### AdminDashboard.js
- Main admin interface
- Displays user statistics
- Implements search/filter functionality
- Shows user table with actionable links
- Protected route - redirects non-admins to login

#### AdminUserDetail.js
- Shows detailed user information
- Lists all trips created by the user
- Implements delete functionality with confirmation
- Handles deletion errors gracefully
- Updates UI immediately after deletion

### API Functions
Added to `api.js`:
```javascript
adminAPI = {
  getAllUsers()
  getUserTrips(userId)
  deleteTripAsAdmin(tripId)
  getAdminStats()
}
```

### Routing
Updated `App.js` with new routes:
```
/admin/login              - AdminLogin component
/admin/dashboard          - AdminDashboard (protected)
/admin/user/:userId       - AdminUserDetail (protected)
```

### Authentication
- `AdminProtectedRoute` - Custom route component that checks `isAdmin` localStorage flag
- Redirects unauthorized users to `/admin/login`

## Styling

### CSS Files Created
1. **Admin.css** - Admin login page styling
2. **AdminDashboard.css** - Dashboard and users table styling
3. **AdminUserDetail.css** - User detail page and trip cards styling

### Design Features
- Modern gradient backgrounds (purple/blue)
- Responsive grid layouts
- Interactive cards with hover effects
- Smooth animations and transitions
- Mobile-responsive design
- Professional data table styling
- Color-coded badges (Admin/User, Public/Private)

## Security Features

1. **Token-Based Authentication**: JWT tokens include `isAdmin` flag
2. **Route Protection**: All admin routes require valid admin token
3. **Authorization Checks**: Backend verifies admin status before operations
4. **No Privilege Escalation**: Regular users cannot access admin routes
5. **Secure Deletion**: Trip deletion requires admin authentication
6. **Password Hashing**: Admin password is securely hashed with bcryptjs

## User Workflow

### Access Admin Panel
1. Navigate to home page
2. Click "Admin" button in navbar (non-logged-in users)
3. Or login as admin, then access "Admin Panel" button

### Manage Users
1. View all users in the dashboard
2. Search/filter users by name or email
3. Click "View Trips" to see user's trips

### Delete Trips
1. Navigate to user details page
2. View all trips created by that user
3. Click "Delete" button on any trip
4. Confirm deletion in popup
5. Trip is immediately removed

## Testing the Admin Panel

### Test Credentials
```
Email:    sth.aryan07@gmail.com
Password: Lhamu123
```

### Test Scenarios
1. **Login Test**: Log in with admin credentials
2. **Dashboard Test**: View admin stats and user list
3. **Search Test**: Search for users
4. **Trip Management**: View user trips and delete them
5. **Access Control**: Try accessing admin routes without login

## Future Enhancements

Potential features to add:
- User account deletion
- User role management (promote/demote to admin)
- Bulk operations (delete multiple trips)
- Advanced filtering and sorting
- Trip modification capabilities
- User activity logs
- Admin action audit trails
- Email notifications
- Advanced analytics and charts
