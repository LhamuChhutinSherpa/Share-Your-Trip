const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {
  submitReport,
  getAllReports,
  deleteReportedTrip,
  updateReportStatus
} = require('../controllers/reportController');

// User routes
router.post('/', authMiddleware, submitReport);

// Admin routes
router.get('/', adminMiddleware, getAllReports);
router.put('/:reportId/status', adminMiddleware, updateReportStatus);
router.delete('/:reportId/delete-trip', adminMiddleware, deleteReportedTrip);

module.exports = router;
