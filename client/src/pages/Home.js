import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { tripAPI, authAPI } from '../api/api';
import '../styles/Home.css';

const Home = () => {
  const navigate = useNavigate();
  const isLoggedIn = localStorage.getItem('token');
  const isAdmin = localStorage.getItem('isAdmin');
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [filteredTrips, setFilteredTrips] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    const fetchPublicTrips = async () => {
      try {
        const response = await tripAPI.getAllPublicTrips();
        setTrips(response.data);
        setFilteredTrips(response.data);
      } catch (err) {
        setError('Failed to load trips');
      } finally {
        setLoading(false);
      }
    };

    fetchPublicTrips();
  }, []);

  useEffect(() => {
    const filtered = trips.filter(trip =>
      trip.location.toLowerCase().includes(searchLocation.toLowerCase())
    );
    setFilteredTrips(filtered);
  }, [searchLocation, trips]);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!isLoggedIn) return;
      try {
        const response = await authAPI.getNotifications();
        setNotifications(response.data);
      } catch (err) {
        setNotificationError('Failed to load notifications');
      }
    };

    fetchNotifications();
  }, [isLoggedIn]);

  return (
    <div className="home-container">
      <nav className="navbar">
        <div className="nav-content">
          <Link to="/" className="logo">Share your Trip</Link>
          <div className="nav-buttons">
            <button onClick={() => navigate('/explore')} className="nav-btn">Explore All</button>
            {isAdmin ? (
              <>
                <button onClick={() => navigate('/admin/dashboard')} className="nav-btn admin-btn">Admin Panel</button>
                <button onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  localStorage.removeItem('isAdmin');
                  navigate('/');
                }} className="nav-btn logout">Logout</button>
              </>
            ) : isLoggedIn ? (
              <>
                <div className="notification-wrapper">
                  <button
                    className="nav-btn notification-btn"
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                  >
                    🔔
                    {notifications.filter((n) => !n.read).length > 0 && (
                      <span className="notification-badge">{notifications.filter((n) => !n.read).length}</span>
                    )}
                  </button>
                  {notificationsOpen && (
                    <div className="notification-panel">
                      <div className="notification-panel-header">
                        <h4>Notifications</h4>
                        <button
                          className="mark-all-btn"
                          onClick={async () => {
                            try {
                              await authAPI.markAllNotificationsRead();
                              setNotifications((current) => current.map((item) => ({ ...item, read: true })));
                            } catch (err) {
                              setNotificationError('Failed to update notifications');
                            }
                          }}
                        >
                          Mark all read
                        </button>
                      </div>
                      {notificationError && <p className="notification-error">{notificationError}</p>}
                      {notifications.length === 0 ? (
                        <p className="notification-empty">You have no notifications yet.</p>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification._id}
                            className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                          >
                            <p>{notification.message}</p>
                            <span>{new Date(notification.createdAt).toLocaleString()}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <button onClick={() => navigate('/dashboard')} className="nav-btn">Profile</button>
                <button onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  navigate('/');
                }} className="nav-btn logout">Logout</button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('/login')} className="nav-btn">Login</button>
                <button onClick={() => navigate('/register')} className="nav-btn primary">Sign Up</button>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="hero">
        <h2>Share Your Travel Stories</h2>
        <p>Create and share your amazing trip itineraries with the world</p>
        <button onClick={() => navigate(isLoggedIn ? '/create-trip' : '/register')} className="cta-btn">
          {isLoggedIn ? 'Create a Trip' : 'Get Started'}
        </button>
      </div>

      <div className="features">
        <div className="feature">
          <h1>🧾</h1>
          <h3>Smart Itineraries</h3>
          <p>Build detailed day-by-day plans with maps, photos, and notes. </p>
        </div>
        <div className="feature">
          <h1>🏛️</h1>
          <h3>Community Driven</h3>
          <p>Connect with fellow travelers, get real recommendations, and find travel buddies.</p>
        </div>
        <div className="feature">
          <h1>🚀</h1>
          <h3>Inspire</h3>
          <p>Get inspiration from other users</p>
        </div>
      </div>

      <div className="public-trips-section">
        <h2>Trending Trips</h2>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <p className="loading">Loading trips...</p>
        ) : (
          <>
            <div className="trips-grid">
              {trips
                .slice()
                .sort((a, b) => ((b.likes?.length || 0) + (b.comments?.length || 0)) - ((a.likes?.length || 0) + (a.comments?.length || 0)))
                .slice(0, 3)
                .map(trip => (
                  <div key={trip._id} className="trip-card" onClick={() => navigate(`/trip/${trip._id}`)}>
                    <div className="trip-card-image">
                      {trip.coverImage && (
                        <img src={`http://localhost:5000${trip.coverImage}`} alt={trip.title} />
                      )}
                      <div className="trip-card-overlay">
                        <div className="trip-location-badge">{trip.location}</div>
                        <div className="trip-duration-badge">
                          {Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24))} Days • {new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <div className="trip-header">
                      <h3>
                        {trip.title}
                        {trip.isBookable && <span className="bookable-tag">Bookable</span>}
                      </h3>
                    </div>
                    <div className="trip-footer">
                      <span className="trip-author">{trip.userId?.name || 'Anonymous'}</span>
                      <div className="trip-stats">
                        <span className="trip-stat likes">❤️ {trip.likes?.length || 0}</span>
                        <span className="trip-stat comments">💬 {trip.comments?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <button className="view-btn" onClick={() => navigate('/explore')}>View All Trips</button>
            </div>
          </>
        )}
      </div>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-links">
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/explore" className="footer-link">Explore</Link>
            <Link to="/register" className="footer-link">Sign In</Link>
            <Link to="/login" className="footer-link">Log In</Link>
          </div>
          <div className="footer-copyright">
            <p>&copy; 2024 Share your Trip. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;

