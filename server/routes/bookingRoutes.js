const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.post('/', authMiddleware, bookingController.bookTrip);
router.post('/initiate', authMiddleware, bookingController.initiateBookingPayment);
router.post('/verify', authMiddleware, bookingController.verifyBookingPayment);
router.get('/my-bookings', authMiddleware, bookingController.getMyBookings);
router.get('/for-my-trips', authMiddleware, bookingController.getBookingsForMyTrips);
router.get('/pending', authMiddleware, adminMiddleware, bookingController.getPendingBookings);
router.get('/all', authMiddleware, adminMiddleware, bookingController.getAllBookings);
router.put('/:bookingId/status', authMiddleware, adminMiddleware, bookingController.updateBookingStatus);

module.exports = router;