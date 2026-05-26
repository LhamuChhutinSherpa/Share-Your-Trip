import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { adminAPI } from '../api/api';
import '../styles/AdminUserDetail.css';

function AdminUserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingTripId, setDeletingTripId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) {
      navigate('/login');
      return;
    }

    fetchUserTrips();
  }, [userId, navigate]);

  const fetchUserTrips = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getUserTrips(userId);
      setUser(response.data.user);
      setTrips(response.data.trips);
      setError('');
    } catch (err) {
      setError('Failed to fetch user trips');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async (tripId) => {
    if (!window.confirm('Are you sure you want to delete this trip permanently?')) {
      return;
    }

    try {
      setDeletingTripId(tripId);
      await adminAPI.deleteTripAsAdmin(tripId);
      
      // Remove the trip from the local state
      setTrips(trips.filter(trip => trip._id !== tripId));
      setError('');
    } catch (err) {
      setError('Failed to delete trip');
      console.error(err);
    } finally {
      setDeletingTripId(null);
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading user details...</div>;
  }

  if (!user) {
    return (
      <div className="admin-error-container">
        <p className="admin-error-message">User not found</p>
        <Link to="/admin/dashboard" className="admin-back-btn">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="admin-user-detail-container">
      <nav className="admin-navbar">
        <div className="admin-navbar-content">
          <Link to="/admin/dashboard" className="admin-back-link">← Back to Dashboard</Link>
          <h2 className="admin-navbar-title">User Details</h2>
        </div>
      </nav>

      <div className="admin-main-content">
        {error && <div className="admin-error-message">{error}</div>}

        {/* User Info Section */}
        <div className="admin-user-info-section">
          <h3>User Information</h3>
          <div className="user-info-grid">
            <div className="info-item">
              <label>Name:</label>
              <p>{user.name}</p>
            </div>
            <div className="info-item">
              <label>Email:</label>
              <p>{user.email}</p>
            </div>
            <div className="info-item">
              <label>Role:</label>
              <p>
                <span className={user.isAdmin ? 'admin-badge' : 'user-badge'}>
                  {user.isAdmin ? 'Admin' : 'User'}
                </span>
              </p>
            </div>
            <div className="info-item">
              <label>Member Since:</label>
              <p>{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Trips Section */}
        <div className="admin-trips-section">
          <h3>Trips Created ({trips.length})</h3>

          {trips.length === 0 ? (
            <div className="admin-no-trips">
              <p>This user hasn't created any trips yet.</p>
            </div>
          ) : (
            <div className="admin-trips-grid">
              {trips.map(trip => (
                <div key={trip._id} className="admin-trip-card">
                  <div className="trip-card-header">
                    <h4>{trip.title}</h4>
                    <button
                      onClick={() => handleDeleteTrip(trip._id)}
                      disabled={deletingTripId === trip._id}
                      className="admin-delete-trip-btn"
                    >
                      {deletingTripId === trip._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>

                  {trip.coverImage && (
                    <img src={`http://localhost:5000${trip.coverImage}`} alt={trip.title} className="trip-card-image" />
                  )}

                  <div className="trip-card-content">
                    <p><strong>Location:</strong> {trip.location}</p>
                    <p><strong>Description:</strong> {trip.description.substring(0, 100)}...</p>
                    <div className="trip-dates">
                      <p><strong>Start:</strong> {new Date(trip.startDate).toLocaleDateString()}</p>
                      <p><strong>End:</strong> {new Date(trip.endDate).toLocaleDateString()}</p>
                    </div>
                    {/* <p>
                      <strong>Status:</strong>
                      <span className={trip.isPublic ? 'public-badge' : 'private-badge'}>
                        {trip.isPublic ? 'Public' : 'Private'}
                      </span>
                    </p> */}
                    <p><strong>Days in Itinerary:</strong> {trip.itinerary?.length || 0}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminUserDetail;
