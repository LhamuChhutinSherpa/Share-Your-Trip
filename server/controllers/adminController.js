const User = require('../models/User');
const Trip = require('../models/Trip');
const { addNotificationToUser } = require('./notificationHelper');

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');

    const revenueData = await Trip.aggregate([
      {
        $group: {
          _id: '$userId',
          totalRevenue: {
            $sum: {
              $multiply: [
                2,
                {
                  $floor: {
                    $divide: [{ $size: { $ifNull: ['$likes', []] } }, 1000]
                  }
                }
              ]
            }
          }
        }
      }
    ]);

    const revenueByUserId = revenueData.reduce((acc, item) => {
      acc[item._id.toString()] = item.totalRevenue;
      return acc;
    }, {});

    const usersWithRevenue = users.map(user => ({
      ...user.toObject(),
      totalRevenue: revenueByUserId[user._id.toString()] || 0
    }));

    res.status(200).json(usersWithRevenue);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

const getUserTrips = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const trips = await Trip.find({ userId }).populate('userId', 'name email profilePhoto');
    
    res.status(200).json({
      user,
      trips,
      tripCount: trips.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user trips', error: error.message });
  }
};

const deleteTripAsAdmin = async (req, res) => {
  try {
    const { tripId } = req.params;
    
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const ownerId = trip.userId;
    await Trip.findByIdAndDelete(tripId);

    if (ownerId) {
      await addNotificationToUser(ownerId, {
        type: 'admin',
        message: `Your trip "${trip.title}" was deleted by admin.`,
        tripId: trip._id
      });
    }

    res.status(200).json({ message: 'Trip deleted successfully by admin' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting trip', error: error.message });
  }
};

const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTrips = await Trip.countDocuments();
    const adminUsers = await User.countDocuments({ isAdmin: true });
    
    res.status(200).json({
      totalUsers,
      totalTrips,
      adminUsers
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin stats', error: error.message });
  }
};

module.exports = {
  getAllUsers,
  getUserTrips,
  deleteTripAsAdmin,
  getAdminStats
};
