# Backend API Documentation

## Overview
This is the backend API for the Share My Trip application built with Express.js and MongoDB.

## Installation

```bash
cd server
npm install
```

## Configuration

Create a `.env` file in the server directory:

```
MONGODB_URI=mongodb://localhost:27017/share-my-trip
JWT_SECRET=your_secret_key_here
PORT=5000
NODE_ENV=development
```

## Running the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Reference

### Authentication Endpoints

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Login User
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Get Profile (Protected)
```
GET /api/auth/profile
Authorization: Bearer <token>

Response:
{
  "_id": "user_id",
  "name": "John Doe",
  "email": "john@example.com",
  "profilePhoto": null,
  "bio": "",
  "createdAt": "2024-01-21T10:00:00.000Z"
}
```

#### Update Profile (Protected)
```
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "bio": "Love traveling!"
}

Response:
{
  "message": "Profile updated successfully",
  "user": { ... }
}
```

### Trip Endpoints

#### Create Trip (Protected)
```
POST /api/trips
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Summer Vacation",
  "description": "Amazing trip across Europe",
  "startDate": "2024-07-01",
  "endDate": "2024-07-15",
  "location": "Europe",
  "isPublic": true
}

Response:
{
  "message": "Trip created successfully",
  "trip": { ... }
}
```

#### Get My Trips (Protected)
```
GET /api/trips/my-trips
Authorization: Bearer <token>

Response:
[
  {
    "_id": "trip_id",
    "title": "Summer Vacation",
    "description": "...",
    "startDate": "2024-07-01T00:00:00.000Z",
    "endDate": "2024-07-15T00:00:00.000Z",
    "location": "Europe",
    "userId": { ... },
    "itinerary": [],
    "isPublic": true,
    "likes": 0,
    "createdAt": "2024-01-21T10:00:00.000Z"
  }
]
```

#### Get All Public Trips
```
GET /api/trips/public

Response: [Array of public trips]
```

#### Get Trip by ID
```
GET /api/trips/:id

Response:
{
  "_id": "trip_id",
  "title": "Summer Vacation",
  "description": "...",
  "location": "Europe",
  "startDate": "2024-07-01T00:00:00.000Z",
  "endDate": "2024-07-15T00:00:00.000Z",
  "userId": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "profilePhoto": null,
    "bio": ""
  },
  "itinerary": [
    {
      "day": 1,
      "title": "Arrival in Paris",
      "description": "Arrived at Paris airport",
      "activities": ["Check-in", "Sightseeing"]
    }
  ],
  "isPublic": true,
  "likes": 5,
  "createdAt": "2024-01-21T10:00:00.000Z"
}
```

#### Update Trip (Protected)
```
PUT /api/trips/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Summer Vacation 2024",
  "description": "Updated description"
}

Response:
{
  "message": "Trip updated successfully",
  "trip": { ... }
}
```

#### Delete Trip (Protected)
```
DELETE /api/trips/:id
Authorization: Bearer <token>

Response:
{
  "message": "Trip deleted successfully"
}
```

#### Add Itinerary (Protected)
```
POST /api/trips/:id/itinerary
Authorization: Bearer <token>
Content-Type: application/json

{
  "day": 1,
  "title": "Arrival in Paris",
  "description": "Arrived at Charles de Gaulle airport",
  "activities": ["Check-in", "Hotel check-in", "Evening walk"]
}

Response:
{
  "message": "Itinerary added successfully",
  "trip": { ... }
}
```

## Error Handling

All errors are returned in the following format:

```json
{
  "message": "Error description",
  "error": "Detailed error message (if available)"
}
```

Common status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

## Authentication

The API uses JWT (JSON Web Token) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_token_here>
```

Tokens expire after 7 days.

## Database Models

See the main README.md for database schema information.
