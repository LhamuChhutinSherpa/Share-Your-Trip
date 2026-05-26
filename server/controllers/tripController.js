const Trip = require('../models/Trip');
const User = require('../models/User');
const { addNotificationToUser } = require('./notificationHelper');

const createTrip = async (req, res) => {
  try {
    const { title, description, startDate, endDate, location, isPublic, isBookable, companyName, companyPhone, companyGmail, companyPan, companyLocation, totalBudget, groupSize } = req.body;

    const newTrip = new Trip({
      title,
      description,
      startDate,
      endDate,
      location,
      userId: req.userId,
      isPublic: isPublic !== undefined ? isPublic : true,
      isBookable: isBookable || false,
      companyName,
      companyPhone,
      companyGmail,
      companyPan,
      companyLocation,
      totalBudget,
      groupSize
    });

    // Add cover image URL if file was uploaded
    if (req.file) {
      newTrip.coverImage = `/uploads/${req.file.filename}`;
    }

    await newTrip.save();
    res.status(201).json({ message: 'Trip created successfully', trip: newTrip });
  } catch (error) {
    res.status(500).json({ message: 'Error creating trip', error: error.message });
  }
};

const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.userId }).populate('userId', 'name email');
    res.status(200).json(trips);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching trips', error: error.message });
  }
};

const getAllPublicTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ isPublic: true }).populate('userId', 'name email profilePhoto bio');
    res.status(200).json(trips);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching public trips', error: error.message });
  }
};

const getTripById = async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await Trip.findById(id)
      .populate('userId', 'name email profilePhoto bio')
      .populate('comments.userId', 'name');
    
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Check if trip is public or belongs to user
    if (!trip.isPublic && trip.userId._id.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to view this trip' });
    }

    res.status(200).json(trip);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching trip', error: error.message });
  }
};

const updateTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await Trip.findById(id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this trip' });
    }

    // Update trip fields
    trip.title = req.body.title || trip.title;
    trip.description = req.body.description || trip.description;
    trip.startDate = req.body.startDate || trip.startDate;
    trip.endDate = req.body.endDate || trip.endDate;
    trip.location = req.body.location || trip.location;
    trip.isPublic = req.body.isPublic !== undefined ? req.body.isPublic : trip.isPublic;
    trip.isBookable = req.body.isBookable !== undefined ? req.body.isBookable : trip.isBookable;
    trip.companyName = req.body.companyName || trip.companyName;
    trip.companyPhone = req.body.companyPhone || trip.companyPhone;
    trip.companyGmail = req.body.companyGmail || trip.companyGmail;
    trip.companyPan = req.body.companyPan || trip.companyPan;
    trip.companyLocation = req.body.companyLocation || trip.companyLocation;
    trip.totalBudget = req.body.totalBudget || trip.totalBudget;
    trip.groupSize = req.body.groupSize || trip.groupSize;

    // Update cover image if new file was uploaded
    if (req.file) {
      trip.coverImage = `/uploads/${req.file.filename}`;
    }

    trip.updatedAt = Date.now();
    await trip.save();

    res.status(200).json({ message: 'Trip updated successfully', trip });
  } catch (error) {
    res.status(500).json({ message: 'Error updating trip', error: error.message });
  }
};

const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await Trip.findById(id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this trip' });
    }

    await Trip.findByIdAndDelete(id);
    res.status(200).json({ message: 'Trip deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting trip', error: error.message });
  }
};

const addItinerary = async (req, res) => {
  try {
    const { id } = req.params;
    const { day, title, description, activities } = req.body;

    const trip = await Trip.findById(id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this trip' });
    }

    const itineraryItem = {
      day,
      title,
      description,
      activities
    };

    // Add image URL if file was uploaded
    if (req.file) {
      itineraryItem.image = `/uploads/${req.file.filename}`;
    }

    trip.itinerary.push(itineraryItem);
    await trip.save();

    res.status(200).json({ message: 'Itinerary added successfully', trip });
  } catch (error) {
    res.status(500).json({ message: 'Error adding itinerary', error: error.message });
  }
};

const updateItinerary = async (req, res) => {
  try {
    const { id, itemIndex } = req.params;
    const { day, title, description, activities } = req.body;

    const trip = await Trip.findById(id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this trip' });
    }

    if (itemIndex < 0 || itemIndex >= trip.itinerary.length) {
      return res.status(400).json({ message: 'Invalid itinerary item index' });
    }

    // Update fields
    trip.itinerary[itemIndex].day = day || trip.itinerary[itemIndex].day;
    trip.itinerary[itemIndex].title = title || trip.itinerary[itemIndex].title;
    trip.itinerary[itemIndex].description = description || trip.itinerary[itemIndex].description;
    trip.itinerary[itemIndex].activities = activities || trip.itinerary[itemIndex].activities;

    // Update image if new file was uploaded
    if (req.file) {
      trip.itinerary[itemIndex].image = `/uploads/${req.file.filename}`;
    }

    await trip.save();

    res.status(200).json({ message: 'Itinerary item updated successfully', trip });
  } catch (error) {
    res.status(500).json({ message: 'Error updating itinerary', error: error.message });
  }
};

const deleteItinerary = async (req, res) => {
  try {
    const { id, itemIndex } = req.params;

    const trip = await Trip.findById(id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this trip' });
    }

    if (itemIndex < 0 || itemIndex >= trip.itinerary.length) {
      return res.status(400).json({ message: 'Invalid itinerary item index' });
    }

    trip.itinerary.splice(itemIndex, 1);
    await trip.save();

    res.status(200).json({ message: 'Itinerary item deleted successfully', trip });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting itinerary', error: error.message });
  }
};

const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    const trip = await Trip.findById(id).populate('comments.userId', 'name');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const commenter = await User.findById(req.userId).select('name');

    const comment = {
      userId: req.userId,
      text,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    trip.comments.push(comment);
    await trip.save();
    await trip.populate('comments.userId', 'name');

    if (String(trip.userId) !== String(req.userId)) {
      await addNotificationToUser(trip.userId, {
        type: 'comment',
        message: `${commenter?.name || 'Someone'} commented on your trip "${trip.title}".`,
        tripId: trip._id
      });
    }

    res.status(201).json({ message: 'Comment added successfully', trip });
  } catch (error) {
    res.status(500).json({ message: 'Error adding comment', error: error.message });
  }
};

const updateComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const { text } = req.body;

    const trip = await Trip.findById(id).populate('comments.userId', 'name');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const comment = trip.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.userId._id.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this comment' });
    }

    comment.text = text;
    comment.updatedAt = Date.now();
    await trip.save();

    res.status(200).json({ message: 'Comment updated successfully', trip });
  } catch (error) {
    res.status(500).json({ message: 'Error updating comment', error: error.message });
  }
};

const deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;

    const trip = await Trip.findById(id).populate('comments.userId', 'name');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const comment = trip.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (comment.userId._id.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    trip.comments.id(commentId).deleteOne();
    await trip.save();

    res.status(200).json({ message: 'Comment deleted successfully', trip });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting comment', error: error.message });
  }
};

const likeTrip = async (req, res) => {
  try {
    const { id } = req.params;

    const trip = await Trip.findById(id).populate('userId', 'name');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Initialize likes as an array if it doesn't exist or is a number
    if (!Array.isArray(trip.likes)) {
      trip.likes = [];
    }

    // Check if user already liked this trip
    const userLikedIndex = trip.likes.findIndex(likedUserId => {
      const likedIdStr = typeof likedUserId === 'object' ? likedUserId.toString() : String(likedUserId);
      return likedIdStr === String(req.userId);
    });

    const isUnliking = userLikedIndex > -1;
    if (isUnliking) {
      trip.likes.splice(userLikedIndex, 1);
    } else {
      trip.likes.push(req.userId);
    }

    await trip.save();
    await trip.populate('userId', 'name email profilePhoto bio');
    await trip.populate('comments.userId', 'name');

    if (!isUnliking && String(trip.userId._id || trip.userId) !== String(req.userId)) {
      await addNotificationToUser(trip.userId, {
        type: 'like',
        message: `Someone liked your trip "${trip.title}".`,
        tripId: trip._id
      });
    }

    res.status(200).json({ message: 'Like toggled successfully', trip });
  } catch (error) {
    console.error('Like error:', error);
    res.status(500).json({ message: 'Error toggling like', error: error.message });
  }
};

module.exports = {
  createTrip,
  getMyTrips,
  getAllPublicTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  addItinerary,
  updateItinerary,
  deleteItinerary,
  addComment,
  updateComment,
  deleteComment,
  likeTrip
};
