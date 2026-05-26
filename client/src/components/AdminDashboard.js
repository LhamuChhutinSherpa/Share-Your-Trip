import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { adminAPI } from '../api/api';
import '../styles/AdminDashboard.css';

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) {
      navigate('/login');
      return;
    }

    fetchUsers();
    fetchStats();
    fetchAllBookings();
  }, [navigate]);

  const fetchUsers = async () => {
    try {
      const response = await adminAPI.getAllUsers();
      setUsers(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch users');
      console.error(err);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getAdminStats();
      setStats(response.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllBookings = async () => {
    setBookingsLoading(true);
    try {
      const response = await adminAPI.getAllBookings();
      setBookings(response.data);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleBookingStatusUpdate = async (bookingId, status) => {
    try {
      await adminAPI.updateBookingStatus(bookingId, status);
      setBookings((prev) => prev.map((booking) => 
        booking._id === bookingId
          ? { ...booking, status: status === 'accepted' ? 'payment_pending' : 'rejected' }
          : booking
      ));
    } catch (err) {
      console.error(`Failed to ${status} booking request:`, err);
      setError(`Unable to ${status} booking request`);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('isAdmin');
    navigate('/login');
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingBookings = bookings.filter((booking) => booking.status === 'pending');
  const paymentPendingBookings = bookings.filter((booking) => booking.status === 'payment_pending');
  const paidBookings = bookings.filter((booking) => booking.status === 'paid');
  const rejectedBookings = bookings.filter((booking) => booking.status === 'rejected');

  if (loading) {
    return <div className="admin-loading">Loading admin dashboard...</div>;
  }

  return (
    <div className="admin-dashboard-container">
      <nav className="admin-navbar">
        <div className="admin-navbar-content">
          <h2 className="admin-navbar-title">Admin Dashboard</h2>
          <div className="admin-nav-actions">
            <Link to="/admin/reports" className="admin-reports-link">📋 Reports</Link>
            <button onClick={handleLogout} className="admin-logout-btn">Logout</button>
          </div>
        </div>
      </nav>

      <div className="admin-main-content">
        {/* Stats Section */}
        {stats && (
          <div className="admin-stats-section">
            <div className="stat-card">
              <h3>Total Users</h3>
              <p className="stat-number">{stats.totalUsers}</p>
            </div>
            <div className="stat-card">
              <h3>Total Trips</h3>
              <p className="stat-number">{stats.totalTrips}</p>
            </div>
            <div className="stat-card">
              <h3>Admin Users</h3>
              <p className="stat-number">{stats.adminUsers}</p>
            </div>
          </div>
        )}

        {error && <div className="admin-error-message">{error}</div>}

        {/* Users Table Section */}
        <div className="admin-users-section">
          <div className="admin-section-header">
            <h3>All Users ({filteredUsers.length})</h3>
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin-search-input"
            />
          </div>

          <div className="admin-table-responsive">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Revenue</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map(user => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={user.isAdmin ? 'admin-badge' : 'user-badge'}>
                          {user.isAdmin ? 'Admin' : 'User'}
                        </span>
                      </td>
                      <td>${user.totalRevenue || 0}</td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <Link
                          to={`/admin/user/${user._id}`}
                          className="admin-view-trips-btn"
                        >
                          View Trips
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="admin-no-data">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-users-section">
          <div className="admin-section-header">
            <h3>Booking Requests</h3>
          </div>

          <div className="admin-bookings-lists">
            <div className="admin-bookings-section">
              <h4>Pending Approval ({pendingBookings.length})</h4>
              <div className="admin-table-responsive">
                <table className="admin-users-table">
                  <thead>
                    <tr>
                      <th>Trip</th>
                      <th>User</th>
                      <th>Phone</th>
                      <th>No of People</th>
                      <th>Note</th>
                      <th>Requested Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookingsLoading ? (
                      <tr>
                        <td colSpan="7" className="admin-no-data">Loading booking requests...</td>
                      </tr>
                    ) : pendingBookings.length > 0 ? (
                      pendingBookings.map((booking) => (
                        <tr key={booking._id}>
                          <td>{booking.tripId?.title || 'Unknown Trip'}</td>
                          <td>{booking.userId?.name || 'Unknown User'}</td>
                          <td>{booking.phone}</td>
                          <td>{booking.numPeople || '-'}</td>
                          <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{booking.note || '-'}</td>
                          <td>{new Date(booking.bookedAt).toLocaleDateString()}</td>
                          <td>
                            <button
                              className="admin-action-btn"
                              onClick={() => handleBookingStatusUpdate(booking._id, 'accepted')}
                            >
                              Accept
                            </button>
                            <button
                              className="admin-reject-btn"
                              onClick={() => handleBookingStatusUpdate(booking._id, 'rejected')}
                              style={{ marginLeft: '10px' }}
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="admin-no-data">
                          No pending bookings.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="admin-bookings-section">
              <h4>Payment Pending ({paymentPendingBookings.length})</h4>
              <div className="admin-table-responsive">
                <table className="admin-users-table">
                  <thead>
                    <tr>
                      <th>Trip</th>
                      <th>User</th>
                      <th>Phone</th>
                      <th>No of People</th>
                      <th>Note</th>
                      <th>Requested Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookingsLoading ? (
                      <tr>
                        <td colSpan="6" className="admin-no-data">Loading booking requests...</td>
                      </tr>
                    ) : paymentPendingBookings.length > 0 ? (
                      paymentPendingBookings.map((booking) => (
                        <tr key={booking._id}>
                          <td>{booking.tripId?.title || 'Unknown Trip'}</td>
                          <td>{booking.userId?.name || 'Unknown User'}</td>
                          <td>{booking.phone}</td>
                          <td>{booking.numPeople || '-'}</td>
                          <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{booking.note || '-'}</td>
                          <td>{new Date(booking.bookedAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="admin-no-data">
                          No payment-pending bookings.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="admin-bookings-section">
              <h4>Paid Bookings ({paidBookings.length})</h4>
              <div className="admin-table-responsive">
                <table className="admin-users-table">
                  <thead>
                    <tr>
                      <th>Trip</th>
                      <th>User</th>
                      <th>Phone</th>
                      <th>No of People</th>
                      <th>Note</th>
                      <th>Requested Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookingsLoading ? (
                      <tr>
                        <td colSpan="6" className="admin-no-data">Loading booking requests...</td>
                      </tr>
                    ) : paidBookings.length > 0 ? (
                      paidBookings.map((booking) => (
                        <tr key={booking._id}>
                          <td>{booking.tripId?.title || 'Unknown Trip'}</td>
                          <td>{booking.userId?.name || 'Unknown User'}</td>
                          <td>{booking.phone}</td>
                          <td>{booking.numPeople || '-'}</td>
                          <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{booking.note || '-'}</td>
                          <td>{new Date(booking.bookedAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="admin-no-data">
                          No paid bookings.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {rejectedBookings.length > 0 && (
              <div className="admin-bookings-section">
                <h4>Rejected Bookings ({rejectedBookings.length})</h4>
                <div className="admin-table-responsive">
                  <table className="admin-users-table">
                    <thead>
                      <tr>
                        <th>Trip</th>
                        <th>User</th>
                        <th>Phone</th>
                        <th>No of People</th>
                        <th>Note</th>
                        <th>Requested Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rejectedBookings.map((booking) => (
                        <tr key={booking._id}>
                          <td>{booking.tripId?.title || 'Unknown Trip'}</td>
                          <td>{booking.userId?.name || 'Unknown User'}</td>
                          <td>{booking.phone}</td>
                          <td>{booking.numPeople || '-'}</td>
                          <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{booking.note || '-'}</td>
                          <td>{new Date(booking.bookedAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Users Table Section */}
      </div>
    </div>
  );
}

export default AdminDashboard;
