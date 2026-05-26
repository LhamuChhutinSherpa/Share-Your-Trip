const express = require('express');
const router = express.Router();
const adminMiddleware = require('../middleware/adminMiddleware');
const {
  getAllUsers,
  getUserTrips,
  deleteTripAsAdmin,
  getAdminStats
} = require('../controllers/adminController');

// All admin routes require admin authentication
router.get('/users', adminMiddleware, getAllUsers);
router.get('/users/:userId/trips', adminMiddleware, getUserTrips);
router.delete('/trips/:tripId', adminMiddleware, deleteTripAsAdmin);
router.get('/stats', adminMiddleware, getAdminStats);

module.exports = router;
