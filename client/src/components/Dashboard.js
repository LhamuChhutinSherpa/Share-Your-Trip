import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tripAPI, authAPI, bookingAPI } from '../api/api';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const [trips, setTrips] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await tripAPI.getMyTrips();
        setTrips(response.data);
      } catch (err) {
        setError('Failed to load trips');
      }
    };

    const fetchBookings = async () => {
      try {
        const response = await bookingAPI.getBookingsForMyTrips();
        setBookings(response.data);
      } catch (err) {
        console.error('Failed to load bookings:', err);
      }
    };

    const fetchMyBookings = async () => {
      try {
        const response = await bookingAPI.getMyBookings();
        setMyBookings(response.data);
      } catch (err) {
        console.error('Failed to load my bookings:', err);
      }
    };

    const loadData = async () => {
      await fetchTrips();
      await fetchBookings();
      await fetchMyBookings();
      setLoading(false);
    };

    loadData();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      try {
        await tripAPI.deleteTrip(id);
        setTrips(trips.filter(trip => trip._id !== id));
      } catch (err) {
        setError('Failed to delete trip');
      }
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMessage('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage('All fields are required');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage('New password and confirm password must match');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage('New password must be at least 6 characters');
      return;
    }

    try {
      setIsUpdatingPassword(true);
      const response = await authAPI.changePassword(currentPassword, newPassword);
      setPasswordMessage(response.data.message || 'Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setIsModalOpen(false);
        setPasswordMessage('');
      }, 1500);
    } catch (err) {
      setPasswordMessage(err.response?.data?.message || 'Error changing password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const openPasswordModal = () => {
    setPasswordMessage('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setIsModalOpen(true);
  };

  const closePasswordModal = () => {
    setIsModalOpen(false);
    setPasswordMessage('');
  };

  const handlePayNow = (tripId) => {
    navigate(`/trip/${tripId}`);
  };

  // Calculate total likes and income per trip
  const totalLikes = trips.reduce((sum, trip) => sum + (trip.likes?.length || 0), 0);
  const totalIncome = trips.reduce((sum, trip) => {
    const tripLikes = trip.likes?.length || 0;
    const tripIncome = Math.floor(tripLikes / 1000) * 2;
    return sum + tripIncome;
  }, 0);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-top-row">
            <button className="back-to-home-btn" onClick={() => navigate('/')}>Back to Home</button>
            {/* <h1>My Trips</h1> */}
          </div>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <button className="change-password-btn" onClick={openPasswordModal}>Change Password</button>
            <button onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              navigate('/login');
            }}>Logout</button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <button className="create-btn" onClick={() => navigate('/create-trip')}>
          + Create New Trip
        </button>

        {/* Income Statistics Section */}
        <div className="income-stats">
          <div className="stat-item">
            <div className="stat-label">Total Trips</div>
            <div className="stat-value">{trips.length}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Total Likes</div>
            <div className="stat-value">{totalLikes}</div>
          </div>
          <div className="stat-item income-highlight">
            <div className="stat-label">Total Income</div>
            <div className="stat-value">${totalIncome}</div>
          </div>
        </div>

        {/* Bookings Section */}
        {bookings.length > 0 && (
          <div className="bookings-section">
            <h3>My Trip Bookings ({bookings.length})</h3>
            <div className="bookings-table-responsive">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Trip Title</th>
                    <th>Booked By</th>
                    <th>Phone</th>
                    <th>Gmail</th>
                    <th>Status</th>
                    <th>Booked Date</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(booking => (
                    <tr key={booking._id}>
                      <td>{booking.tripId?.title || 'Unknown trip'}</td>
                      <td>{booking.userId?.name || 'Unknown user'}</td>
                      <td>{booking.phone}</td>
                      <td>{booking.gmail || 'N/A'}</td>
                      <td>{booking.status === 'payment_pending' ? 'Payment Pending' : booking.status === 'pending' ? 'Pending Approval' : booking.status === 'paid' ? 'Paid' : booking.status === 'rejected' ? 'Rejected' : booking.status}</td>
                      <td>{new Date(booking.bookedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {myBookings.length > 0 && (
          <div className="bookings-section">
            <h3>My Bookings ({myBookings.length})</h3>
            <div className="bookings-table-responsive">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Trip Title</th>
                    <th>Status</th>
                    <th>Booked Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myBookings.map(booking => (
                    <tr key={booking._id}>
                      <td>{booking.tripId?.title || 'Unknown trip'}</td>
                      <td>{booking.status === 'payment_pending' ? 'Payment Pending' : booking.status === 'pending' ? 'Pending Approval' : booking.status === 'paid' ? 'Paid' : booking.status === 'rejected' ? 'Rejected' : booking.status}</td>
                      <td>{new Date(booking.bookedAt).toLocaleDateString()}</td>
                      <td>
                        {booking.status === 'payment_pending' ? (
                          <button className="action-btn" onClick={() => handlePayNow(booking.tripId?._id)}>
                            Pay Now
                          </button>
                        ) : (
                          <span>{booking.status === 'paid' ? 'Paid' : '—'}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Income Breakdown */}
        {/* {totalLikes > 0 && (
          <div className="income-breakdown">
            <p>💰 You've earned <strong>${totalIncome}</strong> from <strong>{totalLikes}</strong> total likes across your trips!</p>
            <p className="breakdown-note">Each trip earns $2 for every 1000 likes received independently.</p>
            {totalIncome === 0 && totalLikes > 0 && (
              <p className="next-milestone">Keep creating awesome trips! Your trips need 1000+ likes each to start earning.</p>
            )}
          </div>
        )} */}

        {error && <div className="error-message">{error}</div>}

        {isModalOpen && (
          <div className="modal-overlay" onClick={closePasswordModal}>
            <div className="password-modal" onClick={(e) => e.stopPropagation()}>
              <h3>Change Password</h3>
              {passwordMessage && <div className="password-message">{passwordMessage}</div>}
              <form onSubmit={handlePasswordSubmit}>
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" className="cancel-btn" onClick={closePasswordModal}>Cancel</button>
                  <button type="submit" className="save-btn" disabled={isUpdatingPassword}>
                    {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <p>Loading trips...</p>
        ) : trips.length === 0 ? (
          <p className="no-trips">No trips yet. Create your first trip!</p>
        ) : (
          <div className="trips-grid">
            {trips.map(trip => (
              <div key={trip._id} className="trip-card" onClick={() => navigate(`/trip/${trip._id}`)}>
                {trip.coverImage && (
                  <img src={`http://localhost:5000${trip.coverImage}`} alt={trip.title} className="trip-cover-image" />
                )}
                <div className="trip-header">
                  <h3>{trip.title}</h3>
                  {trip.isBookable && <span className="bookable-tag">Bookable</span>}
                  {/* <span className={`privacy ${trip.isPublic ? 'public' : 'private'}`}>
                    {trip.isPublic ? 'Public' : 'Private'}
                  </span> */}
                </div>
                <p className="trip-location">{trip.location}</p>
                <p className="trip-dates">
                  {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                </p>
                <div className="trip-stats">
                  <span className="trip-likes">❤️ {trip.likes?.length || 0} Likes</span>
                  <span className="trip-income">${Math.floor((trip.likes?.length || 0) / 1000) * 2}</span>
                </div>
                {/* <p className="trip-description">{trip.description.substring(0, 100)}...</p> */}
                <div className="trip-actions">
                  <button className="edit-btn" onClick={(e) => { e.stopPropagation(); navigate(`/edit-trip/${trip._id}`); }}>
                    Edit
                  </button>
                  <button className="delete-btn" onClick={(e) => { e.stopPropagation(); handleDelete(trip._id); }}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
