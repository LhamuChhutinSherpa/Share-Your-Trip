# Frontend Application

React-based frontend for Share My Trip application.

## Installation

```bash
cd client
npm install
```

## Running the Application

```bash
npm start
```

The application will open in your browser at `http://localhost:3000`

## Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/          # React components
│   ├── Login.js
│   ├── Register.js
│   ├── Dashboard.js
│   ├── CreateTrip.js
│   └── TripDetails.js
├── pages/              # Page components
│   └── Home.js
├── api/                # API service
│   └── api.js
├── styles/             # CSS files
│   ├── Auth.css
│   ├── Dashboard.css
│   ├── CreateTrip.css
│   ├── TripDetails.css
│   └── Home.css
├── App.js             # Main app component
├── index.js           # React entry point
└── index.css          # Global styles
```

## Components

### Login
- User login with email and password
- Shows error messages on failed login
- Stores JWT token and user info in localStorage

### Register
- New user registration
- Password validation
- Automatic login after registration

### Dashboard
- View all user trips
- Create new trip button
- Edit and delete trip options
- Logout functionality

### CreateTrip
- Form to create new trip
- Fields: title, description, start/end dates, location
- Public/private toggle
- Form validation

### TripDetails
- View complete trip information
- View itinerary details
- Add new itinerary items (if owner)
- Edit and delete trip (if owner)
- View trip owner information

### Home
- Landing page
- Navigation bar
- Feature highlights
- Call to action for creating trips

## API Integration

The frontend communicates with the backend via Axios. API calls are centralized in `src/api/api.js`.

### Authentication Flow
1. User registers/logs in
2. Backend returns JWT token
3. Token stored in localStorage
4. All subsequent requests include token in Authorization header
5. If token expires or is invalid, user is redirected to login

### Protected Routes
Routes that require authentication:
- `/dashboard` - User's trips
- `/create-trip` - Create new trip
- `/edit-trip/:id` - Edit existing trip

## Environment Configuration

Backend API URL is set in `package.json`:
```json
"proxy": "http://localhost:5000"
```

If running on a different server, update the API calls in `src/api/api.js`

## Features

### User Authentication
- Secure login/register
- JWT token management
- Protected routes

### Trip Management
- Create trips with detailed information
- View all personal trips
- Edit trip details
- Delete trips
- Toggle trip privacy

### Trip Itinerary
- Add day-by-day itinerary
- Multiple activities per day
- View itinerary details

### Public Trips
- Browse all public trips
- View other users' trip details
- User profiles

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Styling

The application uses CSS3 with:
- Flexbox for layouts
- CSS Grid for responsive designs
- Linear gradients for backgrounds
- Smooth transitions and animations

## Performance Optimizations

- Component-based architecture
- Efficient state management
- Lazy loading where possible
- Optimized API calls

## Future Enhancements

- Image upload for trips and profiles
- User comments and reviews
- Trip filtering and search
- Real-time notifications
- Social sharing features
- Dark mode
- Mobile responsiveness improvements
