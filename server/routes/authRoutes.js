const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsRead
} = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.put('/profile/password', authMiddleware, changePassword);
router.get('/notifications', authMiddleware, getNotifications);
router.patch('/notifications/:notificationId/read', authMiddleware, markNotificationAsRead);
router.patch('/notifications/read-all', authMiddleware, markAllNotificationsRead);

module.exports = router;
