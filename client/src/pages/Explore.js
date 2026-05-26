import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { tripAPI } from '../api/api';
import '../styles/Home.css';

const Explore = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [filteredTrips, setFilteredTrips] = useState([]);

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
      trip.location.toLowerCase().includes(searchLocation.toLowerCase()) ||
      trip.title.toLowerCase().includes(searchLocation.toLowerCase())
    );
    setFilteredTrips(filtered);
  }, [searchLocation, trips]);

  return (
    <div className="home-container">
      <nav className="navbar">
        <div className="nav-content">
          <Link to="/" className="logo">Share My Trip</Link>
          <div className="nav-buttons">
            <button onClick={() => navigate('/explore')} className="nav-btn">Explore All</button>
            {localStorage.getItem('token') ? (
              <>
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

      <div className="public-trips-section">
        <h2>Explore All Trips</h2>

        <div className="filter-container">
          <input
            type="text"
            placeholder="Search by location or title..."
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            className="search-input"
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <p className="loading">Loading trips...</p>
        ) : filteredTrips.length === 0 ? (
          <p className="no-trips">No public trips found. {searchLocation && 'Try a different search.'}</p>
        ) : (
          <div className="trips-grid">
            {filteredTrips.map(trip => (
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
                  <h3>{trip.title}</h3>
                  {trip.isBookable && <span className="bookable-tag">Bookable</span>}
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

export default Explore;
