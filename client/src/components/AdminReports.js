import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { reportAPI } from '../api/api';
import '../styles/AdminReports.css';

function AdminReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, pending, reviewed, resolved
  const [deletingReportId, setDeletingReportId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) {
      navigate('/login');
      return;
    }

    fetchReports();
  }, [navigate]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await reportAPI.getAllReports();
      setReports(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch reports');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async (reportId) => {
    if (!window.confirm('Delete this trip? This action cannot be undone.')) {
      return;
    }

    try {
      setDeletingReportId(reportId);
      await reportAPI.deleteReportedTrip(reportId);
      
      // Update the report status in local state
      setReports(reports.map(report => 
        report._id === reportId ? { ...report, status: 'resolved' } : report
      ));
      setError('');
    } catch (err) {
      setError('Failed to delete trip');
      console.error(err);
    } finally {
      setDeletingReportId(null);
    }
  };

  const handleUpdateStatus = async (reportId, newStatus) => {
    try {
      await reportAPI.updateReportStatus(reportId, newStatus);
      
      // Update the report status in local state
      setReports(reports.map(report => 
        report._id === reportId ? { ...report, status: newStatus } : report
      ));
    } catch (err) {
      setError('Failed to update report status');
      console.error(err);
    }
  };

  const filteredReports = filterStatus === 'all' 
    ? reports 
    : reports.filter(report => report.status === filterStatus);

  if (loading) {
    return <div className="admin-loading">Loading reports...</div>;
  }

  return (
    <div className="admin-reports-container">
      <nav className="admin-navbar">
        <div className="admin-navbar-content">
          <Link to="/admin/dashboard" className="admin-back-link">← Back to Dashboard</Link>
          <h2 className="admin-navbar-title">Trip Reports</h2>
        </div>
      </nav>

      <div className="admin-main-content">
        {error && <div className="admin-error-message">{error}</div>}

        {/* Filter Section */}
        <div className="reports-filter">
          <button 
            className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            All ({reports.length})
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
            onClick={() => setFilterStatus('pending')}
          >
            Pending ({reports.filter(r => r.status === 'pending').length})
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'reviewed' ? 'active' : ''}`}
            onClick={() => setFilterStatus('reviewed')}
          >
            Reviewed ({reports.filter(r => r.status === 'reviewed').length})
          </button>
          <button 
            className={`filter-btn ${filterStatus === 'resolved' ? 'active' : ''}`}
            onClick={() => setFilterStatus('resolved')}
          >
            Resolved ({reports.filter(r => r.status === 'resolved').length})
          </button>
        </div>

        {/* Reports List */}
        {filteredReports.length === 0 ? (
          <div className="no-reports">
            <p>No {filterStatus === 'all' ? '' : filterStatus} reports found.</p>
          </div>
        ) : (
          <div className="reports-list">
            {filteredReports.map(report => (
              <div key={report._id} className={`report-card report-${report.status}`}>
                <div className="report-header">
                  <div className="report-title">
                    <a 
                      href={`/trip/${report.tripId._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="trip-link"
                      title="Open trip in new tab"
                    >
                      {report.tripTitle} 🔗
                    </a>
                    <span className={`status-badge status-${report.status}`}>
                      {report.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="report-date">
                    {new Date(report.createdAt).toLocaleDateString()} {new Date(report.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                <div className="report-info">
                  <div className="info-row">
                    <label>Reported By:</label>
                    <p>{report.reporterName} ({report.reporterEmail})</p>
                  </div>
                  <div className="info-row">
                    <label>Report Description:</label>
                    <p className="report-description">{report.description}</p>
                  </div>
                </div>

                <div className="report-actions">
                  <select 
                    value={report.status} 
                    onChange={(e) => handleUpdateStatus(report._id, e.target.value)}
                    className="status-select"
                  >
                    <option value="pending">Mark as Pending</option>
                    <option value="reviewed">Mark as Reviewed</option>
                    <option value="resolved">Mark as Resolved</option>
                  </select>

                  <button 
                    className="delete-trip-btn"
                    onClick={() => handleDeleteTrip(report._id)}
                    disabled={deletingReportId === report._id}
                  >
                    {deletingReportId === report._id ? 'Deleting...' : 'Delete Trip'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminReports;
