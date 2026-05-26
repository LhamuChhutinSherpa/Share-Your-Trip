import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingAPI } from '../api/api';

const EsewaReturn = () => {
  const [message, setMessage] = useState('Processing your eSewa payment...');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    let pid = query.get('transaction_uuid') || query.get('pid') || null;
    const responseB64 = query.get('response') || query.get('msg') || null;
    const storedData = localStorage.getItem('esewaBookingData');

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

    // If eSewa sent a base64 response body, decode and extract transaction_uuid
    if (!pid && responseB64) {
      try {
        const jsonStr = atob(responseB64);
        const parsed = JSON.parse(jsonStr);
        pid = parsed.transaction_uuid || parsed.pid || null;
      } catch (err) {
        // ignore, fallback to stored pid
      }
    }

    // fallback to stored booking pid
    if (!pid && bookingData?.pid) {
      pid = bookingData.pid;
    }

    if (!pid || !bookingData.bookingId) {
      setError('Payment result data was not found. Please return to the booking page and try again.');
      setMessage('Missing required payment details.');
      setLoading(false);
      return;
    }

    const verifyPayment = async () => {
      try {
        setMessage('Verifying payment and confirming your booking...');
        await bookingAPI.verifyBookingPayment({
          pidx: pid,
          bookingId: bookingData.bookingId,
          method: 'esewa'
        });

        localStorage.removeItem('esewaBookingData');
        setMessage('Payment verified successfully! Your booking is confirmed. Redirecting...');
        setLoading(false);
        setTimeout(() => {
          navigate(`/trip/${bookingData.tripId}`);
        }, 2500);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to verify eSewa payment.');
        setMessage('There was a problem verifying your payment.');
        setLoading(false);
      }
    };

    verifyPayment();
  }, [navigate]);

  return (
    <div className="container">
      <div className="payment-result">
        <h2>eSewa Payment Result</h2>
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

export default EsewaReturn;
