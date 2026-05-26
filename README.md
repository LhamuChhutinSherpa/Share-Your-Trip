# Share My Trip - Full Stack Application

A complete web application for users to create, share, and view travel trip itineraries.

## Features

- **User Authentication**: Register and login with secure JWT tokens
- **Trip Management**: Create, read, update, and delete trips
- **Itinerary Planning**: Add detailed day-by-day itineraries with activities
- **Trip Sharing**: Share trips publicly or keep them private
- **User Profiles**: Manage user profile information

## Technology Stack

### Frontend
- React 18
- React Router for navigation
- Axios for API calls
- CSS3 for styling

### Backend
- Node.js with Express.js
- MongoDB for database
- JWT for authentication
- Bcryptjs for password hashing

## Project Structure

```
share-my-trip/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── pages/         # Page components
│   │   ├── api/           # API service calls
│   │   ├── styles/        # CSS files
│   │   ├── App.js
│   │   └── index.js
│   ├── public/            # Static files
│   └── package.json
│
└── server/                # Express backend
    ├── models/            # MongoDB schemas
    ├── routes/            # API routes
    ├── controllers/       # Route controllers
    ├── middleware/        # Authentication middleware
    ├── server.js          # Main server file
    ├── package.json
    └── .env               # Environment variables
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation & Setup

### 1. Install MongoDB

**Windows:**
- Download MongoDB from: https://www.mongodb.com/try/download/community
- Run the installer and follow the installation wizard
- MongoDB will be installed as a Windows Service

**Verify MongoDB Installation:**
```powershell
mongod --version
```

### 2. Start MongoDB Service

**Windows:**
```powershell
# MongoDB should start automatically as a service
# Or manually start it:
net start MongoDB
```

### 3. Create Database

```powershell
# Open MongoDB Shell
mongosh

# Create database and collection (optional - MongoDB creates them automatically)
use share-my-trip
db.users.insertOne({})
db.trips.insertOne({})
```

### 4. Setup Backend

```powershell
cd server
npm install
```

**Configure Environment Variables:**
Create/update `.env` file:
```
MONGODB_URI=mongodb://localhost:27017/share-my-trip
JWT_SECRET=your_jwt_secret_key_here_change_in_production
PORT=5000
NODE_ENV=development
```

**Start Backend Server:**
```powershell
# Development mode with auto-reload
npm run dev

# Or production mode
npm start
```

The backend will run on `http://localhost:5000`

### 5. Setup Frontend

```powershell
cd client
npm install
npm start
```

The frontend will open on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)

### Trips
- `POST /api/trips` - Create new trip (protected)
- `GET /api/trips/my-trips` - Get user's trips (protected)
- `GET /api/trips/public` - Get all public trips
- `GET /api/trips/:id` - Get specific trip
- `PUT /api/trips/:id` - Update trip (protected)
- `DELETE /api/trips/:id` - Delete trip (protected)
- `POST /api/trips/:id/itinerary` - Add itinerary item (protected)

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  profilePhoto: String,
  bio: String,
  createdAt: Date
}
```

### Trips Collection
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  startDate: Date,
  endDate: Date,
  location: String,
  coverImage: String,
  userId: ObjectId (ref: User),
  itinerary: [
    {
      day: Number,
      title: String,
      description: String,
      activities: [String]
    }
  ],
  isPublic: Boolean,
  likes: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## Usage Guide

### Register and Login
1. Go to `http://localhost:3000/register`
2. Fill in your details and create an account
3. You'll be redirected to the dashboard

### Create a Trip
1. Click "Create New Trip" button
2. Fill in trip details (title, description, dates, location)
3. Choose to make it public or private
4. Submit to create the trip

### Add Itinerary
1. Go to trip details page
2. Fill in the itinerary form with day information
3. Add activities (comma-separated)
4. Click "Add to Itinerary"

### View Public Trips
1. Go to home page
2. View trips shared by other users
3. Click on a trip to see full details and itinerary

## Environment Variables

```
MONGODB_URI          - MongoDB connection string
JWT_SECRET           - Secret key for JWT signing
PORT                 - Backend server port (default: 5000)
NODE_ENV             - Environment (development/production)
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB service is running
- Check if port 27017 is not blocked
- Verify connection string in `.env`

### Port Already in Use
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <PID> /F
```

### Missing Dependencies
```powershell
# Clear node_modules and reinstall
rm -r node_modules
npm install
```

## Future Enhancements

- Photo uploads for trips and profiles
- User comments and ratings on trips
- Social features (follow users, like trips)
- Trip search and filters
- Email notifications
- Mobile app
- Trip cost tracking
- Collaboration features

## License

MIT

## Support

For issues or questions, please create an issue in the repository.
