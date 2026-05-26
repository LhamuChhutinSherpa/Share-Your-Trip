const User = require('../models/User');

const addNotificationToUser = async (userId, notification) => {
  if (!userId) return null;
  const user = await User.findById(userId);
  if (!user) return null;

  if (!Array.isArray(user.notifications)) {
    user.notifications = [];
  }

  user.notifications.unshift({
    type: notification.type || 'info',
    message: notification.message,
    tripId: notification.tripId,
    bookingId: notification.bookingId,
    read: false,
    createdAt: new Date()
  });

  if (user.notifications.length > 50) {
    user.notifications = user.notifications.slice(0, 50);
  }

  return user.save();
};

const getNotificationsForUser = async (userId) => {
  const user = await User.findById(userId).select('notifications');
  return user?.notifications || [];
};

const markNotificationRead = async (userId, notificationId) => {
  const user = await User.findById(userId);
  if (!user || !Array.isArray(user.notifications)) return null;

  const notification = user.notifications.id(notificationId);
  if (notification) {
    notification.read = true;
    await user.save();
    return notification;
  }
  return null;
};

const markAllNotificationsRead = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !Array.isArray(user.notifications)) return null;

  user.notifications = user.notifications.map((notification) => ({
    ...notification.toObject(),
    read: true
  }));

  await user.save();
  return user.notifications;
};

module.exports = {
  addNotificationToUser,
  getNotificationsForUser,
  markNotificationRead,
  markAllNotificationsRead
};
