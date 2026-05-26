const axios = require('axios');
const crypto = require('crypto');
const Booking = require('../models/Booking');
const Trip = require('../models/Trip');
const { addNotificationToUser } = require('./notificationHelper');

const KHALTI_API_BASE = process.env.KHALTI_API_BASE || 'https://dev.khalti.com/api/v2';
const KHALTI_PAYMENT_INITIATE_URL = `${KHALTI_API_BASE}/epayment/initiate/`;
const KHALTI_LOOKUP_URL = `${KHALTI_API_BASE}/epayment/lookup/`;
const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || 'a27b08b4476e44098a2dbb74bbffdbf8';
// eSewa settings (use RC/test by default; override with env vars)
const ESEWA_API_ROOT = process.env.ESEWA_API_ROOT || 'https://rc-epay.esewa.com.np';
const ESEWA_FORM_URL = `${ESEWA_API_ROOT}/api/epay/main/v2/form`;
const ESEWA_STATUS_URL = process.env.ESEWA_STATUS_URL || `${ESEWA_API_ROOT}/api/epay/transaction/status/`;
const ESEWA_MERCHANT_CODE = process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST';
const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q(';

const bookTrip = async (req, res) => {
  try {
    const { tripId, phone, gmail, numPeople, note } = req.body;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    if (!trip.isBookable) {
      return res.status(400).json({ message: 'This trip is not bookable' });
    }

    const existingBooking = await Booking.findOne({ tripId, userId: req.userId });
    if (existingBooking) {
      return res.status(400).json({ message: 'You already have a booking request for this trip' });
    }

    const newBooking = new Booking({
      tripId,
      userId: req.userId,
      phone,
      gmail,
      numPeople,
      note,
      status: 'pending'
    });

    await newBooking.save();
    res.status(201).json({ message: 'Booking request submitted and waiting for admin approval', booking: newBooking });
  } catch (error) {
    res.status(500).json({ message: 'Error creating booking request', error: error.message });
  }
};

const initiateBookingPayment = async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;
    const numericAmount = Number(amount);

    if (!bookingId || !amount || Number.isNaN(numericAmount)) {
      return res.status(400).json({ message: 'Missing or invalid booking initiation details' });
    }

    if (numericAmount < 1000) {
      return res.status(400).json({ message: 'Amount must be at least 1000 paisa (Rs. 10) for payments' });
    }

    const booking = await Booking.findById(bookingId).populate('tripId');
    if (!booking) {
      return res.status(404).json({ message: 'Booking request not found' });
    }
    if (String(booking.userId) !== String(req.userId)) {
      return res.status(403).json({ message: 'Unauthorized booking initiation' });
    }
    if (booking.status !== 'payment_pending') {
      return res.status(400).json({ message: 'Booking request must be accepted by admin before payment' });
    }
    if (!booking.tripId || !booking.tripId.isBookable) {
      return res.status(400).json({ message: 'This trip is not bookable' });
    }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

    // Khalti flow (default)
    if (!paymentMethod || paymentMethod === 'khalti') {
      const purchaseOrderId = `trip_${booking.tripId._id}_${req.userId}_${Date.now()}`;
      const paymentPayload = {
        return_url: `${clientUrl}/khalti-return`,
        website_url: clientUrl,
        amount: numericAmount,
        purchase_order_id: purchaseOrderId,
        purchase_order_name: booking.tripId.title,
        customer_info: {
          name: booking.gmail || 'Customer',
          email: booking.gmail || '',
          phone: booking.phone
        }
      };

      const response = await axios.post(KHALTI_PAYMENT_INITIATE_URL, paymentPayload, {
        headers: {
          Authorization: `Key ${KHALTI_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.data || !response.data.payment_url) {
        return res.status(400).json({ message: 'Failed to initiate Khalti payment' });
      }

      booking.purchaseOrderId = purchaseOrderId;
      booking.paymentUrl = response.data.payment_url;
      booking.pidx = response.data.pidx;
      await booking.save();

      return res.status(200).json({
        paymentUrl: response.data.payment_url,
        pidx: response.data.pidx,
        purchaseOrderId,
        method: 'khalti'
      });
    }

    // eSewa flow
    if (paymentMethod === 'esewa') {
      // eSewa expects amounts in rupees (not paisa)
      const rupees = (numericAmount / 100).toFixed(2);
      const transaction_uuid = `trip_${booking.tripId._id}_${req.userId}_${Date.now()}`;

      // signed fields per docs: total_amount,transaction_uuid,product_code
      const total_amount = rupees; // include tax/service/delivery if needed
      const signed_field_names = 'total_amount,transaction_uuid,product_code';
      const signString = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${ESEWA_MERCHANT_CODE}`;
      const hmac = crypto.createHmac('sha256', ESEWA_SECRET_KEY);
      hmac.update(signString);
      const signature = hmac.digest('base64');

      const esewaParams = {
        amount: total_amount,
        tax_amount: '0',
        product_service_charge: '0',
        product_delivery_charge: '0',
        product_code: ESEWA_MERCHANT_CODE,
        total_amount,
        transaction_uuid,
        success_url: `${clientUrl}/esewa-return`,
        failure_url: `${clientUrl}/esewa-return`,
        signed_field_names,
        signature
      };

      booking.purchaseOrderId = transaction_uuid;
      booking.esewa = { pid: transaction_uuid, amt: total_amount };
      booking.paymentUrl = ESEWA_FORM_URL; // client will POST form to this
      await booking.save();

      return res.status(200).json({
        method: 'esewa',
        esewaUrl: ESEWA_FORM_URL,
        params: esewaParams,
        pid: transaction_uuid
      });
    }
  } catch (error) {
    const errorData = error.response?.data || error.message;
    console.error('Khalti initiate error:', errorData);
    const detail = error.response?.data?.detail || error.response?.data?.message || error.response?.data?.error_key;
    const errorMessage = detail ? String(detail) : String(error.message || errorData);
    return res.status(500).json({ message: 'Error initiating Khalti payment', detail: errorMessage, raw: errorData });
  }
};

const verifyBookingPayment = async (req, res) => {
  try {
    const { bookingId, pidx, method } = req.body;

    if (!bookingId || !pidx) {
      return res.status(400).json({ message: 'Missing payment or booking details' });
    }

    const booking = await Booking.findById(bookingId).populate('tripId');
    if (!booking) {
      return res.status(404).json({ message: 'Booking request not found' });
    }
    if (String(booking.userId) !== String(req.userId)) {
      return res.status(403).json({ message: 'Unauthorized payment verification' });
    }
    if (booking.status !== 'payment_pending') {
      return res.status(400).json({ message: 'Booking request must be payment pending before verification' });
    }

    // Khalti verification
    if (!method || method === 'khalti') {
      const lookupResponse = await axios.post(KHALTI_LOOKUP_URL, { pidx }, {
        headers: {
          Authorization: `Key ${KHALTI_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      if (!lookupResponse.data || lookupResponse.data.status !== 'Completed') {
        return res.status(400).json({ message: 'Payment is not completed yet', details: lookupResponse.data });
      }

      booking.status = 'paid';
      booking.pidx = pidx;
      await booking.save();

      return res.status(200).json({ message: 'Payment verified and booking confirmed', booking });
    }

    // eSewa verification (use status API per docs)
    if (method === 'esewa') {
      // use status check endpoint: /api/epay/transaction/status/?product_code=...&total_amount=...&transaction_uuid=...
      const amt = booking.esewa?.amt || (booking.tripId?.totalBudget ? (Number(booking.tripId.totalBudget)).toFixed(2) : undefined);
      if (!amt) {
        return res.status(400).json({ message: 'Missing amount for eSewa verification' });
      }

      const statusUrl = `${ESEWA_STATUS_URL}?product_code=${encodeURIComponent(ESEWA_MERCHANT_CODE)}&total_amount=${encodeURIComponent(amt)}&transaction_uuid=${encodeURIComponent(pidx)}`;

      const statusResp = await axios.get(statusUrl, { timeout: 10000 });
      const statusData = statusResp.data;

      if (!statusData || !statusData.status || statusData.status !== 'COMPLETE') {
        return res.status(400).json({ message: 'eSewa payment not completed', details: statusData });
      }

      booking.status = 'paid';
      booking.pidx = pidx;
      booking.esewa = { ...(booking.esewa || {}), verified: true, ref_id: statusData.ref_id };
      await booking.save();

      return res.status(200).json({ message: 'eSewa payment verified and booking confirmed', booking });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error verifying payment', error: error.response?.data || error.message });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.userId })
      .populate('tripId', 'title location startDate endDate companyName')
      .populate('userId', 'name email');
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings', error: error.message });
  }
};

const getBookingsForMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.userId, isBookable: true });
    const tripIds = trips.map(trip => trip._id);

    const bookings = await Booking.find({ tripId: { $in: tripIds } })
      .populate('tripId', 'title location startDate endDate companyName')
      .populate('userId', 'name email');
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings', error: error.message });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('tripId', 'title location startDate endDate companyName')
      .populate('userId', 'name email');
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings', error: error.message });
  }
};

const getPendingBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ status: 'pending' })
      .populate('tripId', 'title location startDate endDate companyName')
      .populate('userId', 'name email');
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pending bookings', error: error.message });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status' });
    }

        const booking = await Booking.findById(bookingId).populate('tripId', 'title');
    if (!booking) {
      return res.status(404).json({ message: 'Booking request not found' });
    }

    booking.status = status === 'accepted' ? 'payment_pending' : 'rejected';
    await booking.save();

    const message = status === 'accepted'
      ? `Your booking request for "${booking.tripId?.title || 'the trip'}" has been approved. Please complete payment to confirm your booking.`
      : `Your booking request for "${booking.tripId?.title || 'the trip'}" has been rejected by admin.`;

    await addNotificationToUser(booking.userId, {
      type: 'booking',
      message,
      tripId: booking.tripId?._id,
      bookingId: booking._id
    });

    res.status(200).json({ message: `Booking request ${status === 'accepted' ? 'accepted and moved to payment pending' : 'rejected'}`, booking });
  } catch (error) {
    res.status(500).json({ message: 'Error updating booking status', error: error.message });
  }
};

module.exports = {
  bookTrip,
  initiateBookingPayment,
  verifyBookingPayment,
  getMyBookings,
  getBookingsForMyTrips,
  getAllBookings,
  getPendingBookings,
  updateBookingStatus
};