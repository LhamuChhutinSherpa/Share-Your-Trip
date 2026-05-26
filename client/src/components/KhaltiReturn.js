import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingAPI } from '../api/api';

const KhaltiReturn = () => {
  const [message, setMessage] = useState('Processing your payment completion...');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const pidx = query.get('pidx');
    const status = query.get('status');
    const storedData = localStorage.getItem('khaltiBookingData');

    if (status && status.toLowerCase() !== 'completed') {
      setError('Payment was not completed. Please try again.');
      setMessage('Payment cancelled or failed.');
      setLoading(false);
      return;
    }

    if (!storedData) {
      setError('Booking information was not found. Please return to the trip page and start the booking again.');
      setMessage('Unable to complete booking without stored data.');
      setLoading(false);
      return;
    }

    let bookingData;
    try {
      bookingData = JSON.parse(storedData);
    } catch (err) {
      setError('Stored booking data is invalid. Please retry your booking.');
      setMessage('Unable to read booking data.');
      setLoading(false);
      return;
    }

    if (!pidx || !bookingData.bookingId) {
      setError('Payment result data is incomplete. Please return to the booking page and try again.');
      setMessage('Missing required payment details.');
      setLoading(false);
      return;
    }

    const verifyPayment = async () => {
      try {
        setMessage('Verifying payment and confirming your booking...');
        await bookingAPI.verifyBookingPayment({
          pidx,
          bookingId: bookingData.bookingId
        });

        localStorage.removeItem('khaltiBookingData');
        setMessage('Payment verified successfully! Your booking is confirmed. Redirecting...');
        setLoading(false);
        setTimeout(() => {
          navigate(`/trip/${bookingData.tripId}`);
        }, 2500);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to verify payment.');
        setMessage('There was a problem verifying your payment.');
        setLoading(false);
      }
    };

    verifyPayment();
  }, [navigate]);

  return (
    <div className="container">
      <div className="payment-result">
        <h2>Khalti Payment Result</h2>
        {loading && <p>{message}</p>}
        {!loading && !error && <p>{message}</p>}
        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}
        {!loading && (
          <button onClick={() => navigate('/')}>Go to Home</button>
        )}
      </div>
    </div>
  );
};

export default KhaltiReturn;
