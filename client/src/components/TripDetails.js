import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tripAPI, bookingAPI } from '../api/api';
import ReportModal from './ReportModal';
import '../styles/TripDetails.css';

const TripDetails = () => {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState({
    day: '',
    title: '',
    description: '',
    activities: '',
    image: null
  });
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingData, setEditingData] = useState({
    day: '',
    title: '',
    description: '',
    activities: '',
    image: null
  });
  const [isUpdatingItem, setIsUpdatingItem] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [userHasLiked, setUserHasLiked] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);
  const [copyMessage, setCopyMessage] = useState('');
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingGmail, setBookingGmail] = useState('');
  const [bookingPeople, setBookingPeople] = useState('');
  const [bookingNote, setBookingNote] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [myBookings, setMyBookings] = useState([]);
  const [bookingForTrip, setBookingForTrip] = useState(null);
  const [bookingStatusMessage, setBookingStatusMessage] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const response = await tripAPI.getTripById(id);
        setTrip(response.data);
      } catch (err) {
        setError('Failed to load trip details');
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [id]);

  useEffect(() => {
    const fetchMyBookings = async () => {
      if (!user) return;
      try {
        const response = await bookingAPI.getMyBookings();
        setMyBookings(response.data);
      } catch (err) {
        console.error('Failed to load bookings', err);
      }
    };

    fetchMyBookings();
  }, [user]);

  useEffect(() => {
    if (!trip || !Array.isArray(myBookings)) {
      setBookingForTrip(null);
      return;
    }

    const foundBooking = myBookings.find((booking) => String(booking.tripId?._id) === String(trip._id));
    setBookingForTrip(foundBooking || null);
  }, [trip, myBookings]);

  const handleRequestBooking = async () => {
    if (!bookingPhone.trim()) {
      setError('Phone number is required');
      return;
    }

    const numPeopleValue = Number(bookingPeople);
    if (!bookingPeople || Number.isNaN(numPeopleValue) || numPeopleValue < 1) {
      setError('Please enter a valid number of people');
      return;
    }

    if (!user) {
      navigate('/login');
      return;
    }

    setBookingLoading(true);
    setError('');
    setBookingSuccess(false);
    setBookingStatusMessage('');

    try {
      const response = await bookingAPI.bookTrip({
        tripId: trip._id,
        phone: bookingPhone,
        gmail: bookingGmail,
        numPeople: numPeopleValue,
        note: bookingNote
      });

      setBookingForTrip(response.data.booking);
      setBookingSuccess(true);
      setBookingStatusMessage('Booking request submitted. Waiting for admin approval.');
      setShowBookModal(false);
      setBookingPeople('');
      setBookingNote('');
    } catch (err) {
      const data = err.response?.data;
      let serverMessage = err.message;
      if (data) {
        if (typeof data === 'string') {
          serverMessage = data;
        } else if (data.message || data.detail) {
          serverMessage = data.message || data.detail;
        } else {
          serverMessage = JSON.stringify(data);
        }
      }
      setError(serverMessage || 'Unable to submit booking request');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleStartPayment = async () => {
    if (!bookingForTrip || bookingForTrip.status !== 'payment_pending') {
      setError('Your booking request must be accepted by admin before payment.');
      return;
    }

    const amount = Math.round(Number(trip.totalBudget || 0) * 100);
    if (amount <= 0) {
      setError('Invalid trip amount for payment');
      return;
    }
    if (amount < 1000) {
      setError('Minimum Khalti payment amount is Rs. 10 (1000 paisa).');
      return;
    }

    setPaymentLoading(true);
    setError('');

    try {
      // default to khalti for backward compat
      const method = 'khalti';
      const bookingData = {
        bookingId: bookingForTrip._id,
        tripId: trip._id,
        phone: bookingForTrip.phone,
        gmail: bookingForTrip.gmail,
        amount,
        method
      };
      localStorage.setItem('khaltiBookingData', JSON.stringify(bookingData));

      const response = await bookingAPI.initiateBookingPayment({
        bookingId: bookingForTrip._id,
        amount,
        paymentMethod: method
      });

      const paymentUrl = response.data.paymentUrl;
      if (!paymentUrl) {
        throw new Error('Failed to get Khalti payment URL');
      }

      window.location.href = paymentUrl;
      return;
    } catch (err) {
      const data = err.response?.data;
      let serverMessage = err.message;
      if (data) {
        if (typeof data === 'string') {
          serverMessage = data;
        } else if (data.message || data.detail) {
          serverMessage = data.message || data.detail;
        } else {
          serverMessage = JSON.stringify(data);
        }
      }
      setError(serverMessage || 'Unable to initiate payment');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleStartPaymentWithMethod = async (method) => {
    if (!bookingForTrip || bookingForTrip.status !== 'payment_pending') {
      setError('Your booking request must be accepted by admin before payment.');
      return;
    }

    const amount = Math.round(Number(trip.totalBudget || 0) * 100);
    if (amount <= 0) {
      setError('Invalid trip amount for payment');
      return;
    }
    if (amount < 1000) {
      setError('Minimum payment amount is Rs. 10 (1000 paisa).');
      return;
    }

    setPaymentLoading(true);
    setError('');

    try {
      const bookingData = {
        bookingId: bookingForTrip._id,
        tripId: trip._id,
        phone: bookingForTrip.phone,
        gmail: bookingForTrip.gmail,
        amount,
        method
      };

      if (method === 'khalti') {
        localStorage.setItem('khaltiBookingData', JSON.stringify(bookingData));
      } else if (method === 'esewa') {
        localStorage.setItem('esewaBookingData', JSON.stringify(bookingData));
      }

      const response = await bookingAPI.initiateBookingPayment({
        bookingId: bookingForTrip._id,
        amount,
        paymentMethod: method
      });

      if (response.data.method === 'esewa') {
        // Save pid returned by server so we can verify after redirect
        const pid = response.data.pid;
        const updatedBookingData = { ...bookingData, pid };
        localStorage.setItem('esewaBookingData', JSON.stringify(updatedBookingData));

        // build and submit form to eSewa
        const { esewaUrl, params } = response.data;
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = esewaUrl;
        form.style.display = 'none';
        Object.keys(params).forEach((key) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = params[key];
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
        return;
      }

      // default khalti
      const paymentUrl = response.data.paymentUrl;
      if (!paymentUrl) {
        throw new Error('Failed to get payment URL');
      }

      window.location.href = paymentUrl;
      return;
    } catch (err) {
      const data = err.response?.data;
      let serverMessage = err.message;
      if (data) {
        if (typeof data === 'string') {
          serverMessage = data;
        } else if (data.message || data.detail) {
          serverMessage = data.message || data.detail;
        } else {
          serverMessage = JSON.stringify(data);
        }
      }
      setError(serverMessage || 'Unable to initiate payment');
    } finally {
      setPaymentLoading(false);
    }
  };

  const isUserId = (userId) => String(userId) === String(user?.id);

  useEffect(() => {
    if (trip && user) {
      const hasLiked = Array.isArray(trip.likes) && trip.likes.some((likedUserId) => {
        if (!likedUserId) return false;
        return String(likedUserId) === String(user.id) || String(likedUserId._id) === String(user.id);
      });
      setUserHasLiked(hasLiked);
    }
  }, [trip, user]);

  const handleAddItinerary = async (e) => {
    e.preventDefault();
    const parsedDay = parseInt(itinerary.day, 10);
    if (Number.isNaN(parsedDay) || parsedDay < 1) {
      setError('Day must be 1 or greater');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('day', parsedDay);
      formData.append('title', itinerary.title);
      formData.append('description', itinerary.description);
      formData.append('activities', itinerary.activities);
      
      if (itinerary.image) {
        formData.append('image', itinerary.image);
      }

      const response = await tripAPI.addItinerary(id, formData);
      setTrip(response.data.trip);
      setItinerary({ day: '', title: '', description: '', activities: '', image: null });
    } catch (err) {
      setError('Failed to add itinerary');
    }
  };

  const startEditingItinerary = (index) => {
    const item = trip.itinerary[index];
    setEditingIndex(index);
    setEditingData({
      day: item.day,
      title: item.title,
      description: item.description,
      activities: item.activities,
      image: null
    });
  };

  const handleUpdateItinerary = async (e) => {
    e.preventDefault();
    const parsedDay = parseInt(editingData.day, 10);
    if (Number.isNaN(parsedDay) || parsedDay < 1) {
      setError('Day must be 1 or greater');
      return;
    }

    setIsUpdatingItem(true);
    try {
      const formData = new FormData();
      formData.append('day', parsedDay);
      formData.append('title', editingData.title);
      formData.append('description', editingData.description);
      formData.append('activities', editingData.activities);
      
      if (editingData.image) {
        formData.append('image', editingData.image);
      }

      const response = await tripAPI.updateItinerary(id, editingIndex, formData);
      setTrip(response.data.trip);
      setEditingIndex(null);
      setEditingData({ day: '', title: '', description: '', activities: '', image: null });
    } catch (err) {
      setError('Failed to update itinerary item');
    } finally {
      setIsUpdatingItem(false);
    }
  };

  const handleDeleteItinerary = async (index) => {
    if (window.confirm('Delete this itinerary item?')) {
      try {
        const response = await tripAPI.deleteItinerary(id, index);
        setTrip(response.data.trip);
      } catch (err) {
        setError('Failed to delete itinerary item');
      }
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await tripAPI.addComment(id, { text: commentText });
      setTrip(response.data.trip);
      setCommentText('');
    } catch (err) {
      setError('Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleUpdateComment = async (commentId) => {
    if (!editingCommentText.trim()) return;

    try {
      const response = await tripAPI.updateComment(id, commentId, { text: editingCommentText });
      setTrip(response.data.trip);
      setEditingCommentId(null);
      setEditingCommentText('');
    } catch (err) {
      setError('Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        const response = await tripAPI.deleteComment(id, commentId);
        setTrip(response.data.trip);
      } catch (err) {
        setError('Failed to delete comment');
      }
    }
  };

  const handleLike = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setError('');
    setIsLiking(true);
    try {
      const response = await tripAPI.likeTrip(id);
      const updatedTrip = response.data.trip || response.data;
      setTrip(updatedTrip);
      const hasLiked = Array.isArray(updatedTrip.likes) && updatedTrip.likes.some((likedUserId) => {
        if (!likedUserId) return false;
        return String(likedUserId) === String(user.id) || String(likedUserId._id) === String(user.id);
      });
      setUserHasLiked(hasLiked);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login');
        return;
      }
      setError(err.response?.data?.message || 'Failed to like trip');
    } finally {
      setIsLiking(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyMessage('Link copied in clipboard');
      setTimeout(() => setCopyMessage(''), 3000);
    } catch (err) {
      setError('Unable to copy link. Please try again.');
    }
  };

  if (loading) return <div className="container">Loading...</div>;
  if (error) return <div className="container error-message">{error}</div>;
  if (!trip) return <div className="container">Trip not found</div>;

  const isOwner = user && trip.userId && (
    (typeof trip.userId === 'object' && trip.userId._id && trip.userId._id.toString() === user.id?.toString()) ||
    trip.userId.toString() === user.id?.toString()
  );

  return (
    <div className="trip-details-container">
      <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
      
      <div className="trip-details-header">
        {trip.coverImage && (
          <img src={`http://localhost:5000${trip.coverImage}`} alt={trip.title} className="trip-header-image" />
        )}
        <h1>{trip.title}</h1>
        <p className="trip-owner">By {trip.userId.name}</p>
        {isOwner && (
          <div className="owner-actions">
            <button onClick={() => navigate(`/edit-trip/${trip._id}`)}>Edit</button>
            <button onClick={() => {
              if (window.confirm('Delete this trip?')) {
                tripAPI.deleteTrip(trip._id).then(() => navigate('/dashboard'));
              }
            }}>Delete</button>
          </div>
        )}
        <div className="trip-actions">
          <button 
            className={`like-btn ${userHasLiked ? 'liked' : ''}`}
            onClick={handleLike}
            disabled={isLiking}
          >
            <span className="like-icon">{userHasLiked ? '❤️' : '🤍'}</span>
            <span className="like-count">{trip.likes ? trip.likes.length : 0}</span>
          </button>
          <button 
            className="copy-link-btn"
            onClick={handleCopyLink}
            title="Copy trip link"
          >
            📋 Copy Link
          </button>
         
          {trip.isBookable && !isOwner && (
            bookingForTrip ? (
              bookingForTrip.status === 'payment_pending' ? (
                <div className="payment-options">
                  <button
                    className="book-btn"
                    onClick={() => handleStartPaymentWithMethod('khalti')}
                    disabled={paymentLoading}
                    title="Pay with Khalti"
                  >
                    {paymentLoading ? 'Redirecting...' : 'Pay with Khalti'}
                  </button>
                </div>
              ) : bookingForTrip.status === 'pending' ? (
                <button className="book-btn pending" disabled>
                  ⏳ Booking Pending Approval
                </button>
              ) : bookingForTrip.status === 'rejected' ? (
                <button className="book-btn rejected" disabled>
                  ❌ Booking Request Rejected
                </button>
              ) : bookingForTrip.status === 'paid' ? (
                <button className="book-btn" disabled>
                  ✅ Booking Paid
                </button>
              ) : (
                <button 
                  className="book-btn"
                  onClick={() => setShowBookModal(true)}
                  title="Book this trip"
                >
                  📅 Book this Trip
                </button>
              )
            ) : (
              <button 
                className="book-btn"
                onClick={() => setShowBookModal(true)}
                title="Book this trip"
              >
                📅 Book this Trip
              </button>
            )
          )}
        </div>

        {copyMessage && (
          <div className="success-message">{copyMessage}</div>
        )}

        {reportSuccess && (
          <div className="success-message">
            ✓ Thank you! Your report has been submitted. Our team will review it shortly.
          </div>
        )}

        {bookingSuccess && (
          <div className="success-message">
            ✓ {bookingStatusMessage || "Booking request submitted. Please wait for admin approval."}
          </div>
        )}

        {bookingForTrip && !bookingSuccess && (
          <div className="booking-status-banner">
            {bookingForTrip.status === 'pending' && 'Your booking request is pending admin approval.'}
            {bookingForTrip.status === 'payment_pending' && 'Your booking request has been accepted. Please proceed to payment.'}
            {bookingForTrip.status === 'rejected' && 'Your booking request was rejected by the admin.'}
            {bookingForTrip.status === 'paid' && 'Your booking is paid and confirmed.'}
          </div>
        )}
      </div>

      <div className="trip-info">
        <p><strong>Location:</strong> {trip.location}</p>
        <p><strong>Duration:</strong> {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}</p>
        <p><strong>Description:</strong> {trip.description}</p>
        <p><strong>Privacy:</strong> {trip.isPublic ? 'Public' : 'Private'}</p>
        {trip.isBookable && (
          <>
            <p><strong>Total Budget:</strong> ${trip.totalBudget}</p>
            <p><strong>Group Size:</strong> {trip.groupSize} people</p>
          </>
        )}
      </div>

      <div className="itinerary-section">
        <h2>Itinerary</h2>
        
        {isOwner && (
          <form className="add-itinerary-form" onSubmit={handleAddItinerary}>
            <div className="form-row">
              <div className="form-group">
                <label>Day</label>
                <input
                  type="number"
                  min="1"
                  value={itinerary.day}
                  onChange={(e) => {
                    const parsedDay = parseInt(e.target.value, 10);
                    setItinerary({
                      ...itinerary,
                      day: Number.isNaN(parsedDay) ? '' : Math.max(1, parsedDay)
                    });
                  }}
                  placeholder="1"
                  required
                />
              </div>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={itinerary.title}
                  onChange={(e) => setItinerary({...itinerary, title: e.target.value})}
                  placeholder="Day title"
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={itinerary.description}
                onChange={(e) => setItinerary({...itinerary, description: e.target.value})}
                placeholder="What happened this day?"
                rows="3"
                required
              ></textarea>
            </div>
            <div className="form-group">
              <label>Activities (comma-separated)</label>
              <input
                type="text"
                value={itinerary.activities}
                onChange={(e) => setItinerary({...itinerary, activities: e.target.value})}
                placeholder="e.g., Sightseeing, Hiking, Museum visit"
                required
              />
            </div>
            <div className="form-group">
              <label>Add Image (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setItinerary({...itinerary, image: e.target.files[0]})}
              />
              {itinerary.image && <p className="file-preview">Selected: {itinerary.image.name}</p>}
            </div>
            <button type="submit">Add to Itinerary</button>
          </form>
        )}

        {trip.itinerary && trip.itinerary.length > 0 ? (
          <div className="itinerary-items">
            {trip.itinerary.map((item, index) => (
              <div key={index} className="itinerary-item">
                {editingIndex === index ? (
                  <form className="edit-itinerary-form" onSubmit={handleUpdateItinerary}>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Day</label>
                        <input
                          type="number"
                          min="1"
                          value={editingData.day}
                          onChange={(e) => {
                            const parsedDay = parseInt(e.target.value, 10);
                            setEditingData({
                              ...editingData,
                              day: Number.isNaN(parsedDay) ? '' : Math.max(1, parsedDay)
                            });
                          }}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Title</label>
                        <input
                          type="text"
                          value={editingData.title}
                          onChange={(e) => setEditingData({...editingData, title: e.target.value})}
                          required
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        value={editingData.description}
                        onChange={(e) => setEditingData({...editingData, description: e.target.value})}
                        rows="3"
                        required
                      ></textarea>
                    </div>
                    <div className="form-group">
                      <label>Activities (comma-separated)</label>
                      <input
                        type="text"
                        value={editingData.activities}
                        onChange={(e) => setEditingData({...editingData, activities: e.target.value})}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Change Image (Optional)</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setEditingData({...editingData, image: e.target.files[0]})}
                      />
                      {editingData.image && <p className="file-preview">Selected: {editingData.image.name}</p>}
                    </div>
                    <div className="form-actions">
                      <button type="submit" disabled={isUpdatingItem}>
                        {isUpdatingItem ? 'Updating...' : 'Save Changes'}
                      </button>
                      <button
                        type="button"
                        className="cancel-btn"
                        onClick={() => {
                          setEditingIndex(null);
                          setEditingData({ day: '', title: '', description: '', activities: '', image: null });
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    {item.image && (
                      <img src={`http://localhost:5000${item.image}`} alt={item.title} className="itinerary-image" />
                    )}
                    <h3>Day {item.day}: {item.title}</h3>
                    <p>{item.description}</p>
                    <div className="activities">
                      {item.activities && item.activities.map((activity, idx) => (
                        <span key={idx} className="activity-tag">{activity}</span>
                      ))}
                    </div>
                    {isOwner && (
                      <div className="itinerary-actions">
                        <button className="edit-btn" onClick={() => startEditingItinerary(index)}>
                          Edit
                        </button>
                        <button className="delete-btn" onClick={() => handleDeleteItinerary(index)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p>No itinerary yet.</p>
        )}
         {!isOwner && (
            <button 
              className="report-btn"
              onClick={() => setShowReportModal(true)}
              title="Report this trip"
            >
              🚩 Report
            </button>
          )}
      </div>

      <div className="comments-section">
        <h2>Comments</h2>

        {user && (
          <form className="add-comment-form" onSubmit={handleAddComment}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              rows="3"
              required
            ></textarea>
            <button type="submit" disabled={isSubmittingComment}>
              {isSubmittingComment ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        )}

        {trip.comments && trip.comments.length > 0 ? (
          <div className="comments-list">
            {trip.comments.map((comment) => (
              <div key={comment._id} className="comment-item">
                {editingCommentId === comment._id ? (
                  <form className="edit-comment-form" onSubmit={(e) => {
                    e.preventDefault();
                    handleUpdateComment(comment._id);
                  }}>
                    <textarea
                      value={editingCommentText}
                      onChange={(e) => setEditingCommentText(e.target.value)}
                      required
                    ></textarea>
                    <div className="comment-actions">
                      <button type="submit">Save</button>
                      <button
                        type="button"
                        className="cancel-btn"
                        onClick={() => {
                          setEditingCommentId(null);
                          setEditingCommentText('');
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="comment-header">
                      <h4>
                        {(typeof comment.userId === 'object' ? comment.userId._id : comment.userId) === trip.userId._id
                          ? `${trip.userId.name} (Creator)`
                          : comment.userId?.name || 'Anonymous'
                        }
                      </h4>
                      <span className="comment-date">
                        {new Date(comment.createdAt).toLocaleDateString()} {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="comment-text">{comment.text}</p>
                    {user && (
                      user.id === comment.userId._id || 
                      user.id === comment.userId ||
                      user.id === (typeof comment.userId === 'object' ? comment.userId._id : comment.userId)
                    ) && (
                      <div className="comment-actions">
                        <button
                          className="edit-btn"
                          onClick={() => {
                            setEditingCommentId(comment._id);
                            setEditingCommentText(comment.text);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteComment(comment._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="no-comments">No comments yet. Be the first to comment!</p>
        )}
      </div>

      {showReportModal && !isOwner && (
        <ReportModal 
          tripId={trip._id}
          tripTitle={trip.title}
          onClose={() => setShowReportModal(false)}
          onSuccess={() => setReportSuccess(true)}
        />
      )}

      {showBookModal && (
        <div className="modal-overlay" onClick={() => setShowBookModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Book this Trip</h3>
            <p>Are you sure you want to book this trip? We'll contact you very soon.</p>
            <div className="trip-summary">
              <p><strong>Trip:</strong> {trip.title}</p>
              <p><strong>Location:</strong> {trip.location}</p>
              <p><strong>Duration:</strong> {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}</p>
              <p><strong>Total Budget:</strong> ${trip.totalBudget}</p>
              <p><strong>Group Size:</strong> {trip.groupSize} people</p>
            </div>
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                value={bookingPhone}
                onChange={(e) => setBookingPhone(e.target.value)}
                placeholder="e.g., +1-234-567-8900"
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={bookingGmail}
                onChange={(e) => setBookingGmail(e.target.value)}
                placeholder="e.g., yourname@gmail.com"
              />
            </div>
            <div className="form-group">
              <label>No. of People *</label>
              <input
                type="number"
                min="1"
                value={bookingPeople}
                onChange={(e) => setBookingPeople(e.target.value)}
                placeholder="Number of people"
                required
              />
            </div>
            <div className="form-group">
              <label>Note</label>
              <textarea
                value={bookingNote}
                onChange={(e) => setBookingNote(e.target.value)}
                placeholder="Any allergies or special need we need to know"
              />
            </div>
            <div className="modal-actions">
              <button 
                className="cancel-btn"
                onClick={() => setShowBookModal(false)}
              >
                Cancel
              </button>
              <button 
                className="confirm-btn"
                onClick={handleRequestBooking}
                disabled={bookingLoading}
              >
                {bookingLoading ? 'Booking...' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TripDetails;
