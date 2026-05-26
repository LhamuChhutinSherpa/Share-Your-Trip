const Report = require('../models/Report');
const Trip = require('../models/Trip');
const { addNotificationToUser } = require('./notificationHelper');

const submitReport = async (req, res) => {
  try {
    const { tripId, description } = req.body;
    const userId = req.userId;

    // Get trip details
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Get user info
    const User = require('../models/User');
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Create report
    const newReport = new Report({
      tripId,
      tripTitle: trip.title,
      reportedBy: userId,
      reporterEmail: user.email,
      reporterName: user.name,
      description
    });

    await newReport.save();
    res.status(201).json({ message: 'Report submitted successfully', report: newReport });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting report', error: error.message });
  }
};

const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('tripId', 'title location userId')
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });

    // Filter out reports where trip or user no longer exists
    const validReports = reports.filter(report => report.tripId !== null && report.reportedBy !== null);

    res.status(200).json(validReports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reports', error: error.message });
  }
};

const deleteReportedTrip = async (req, res) => {
  try {
    const { reportId } = req.params;

    // Get the report
    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

        const tripId = report.tripId;
    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const ownerId = trip.userId;
    await Trip.findByIdAndDelete(tripId);

    if (ownerId) {
      await addNotificationToUser(ownerId, {
        type: 'admin',
        message: `Your trip "${trip.title}" was deleted by admin after report review.`,
        tripId: trip._id
      });
    }

    // Update report status to resolved
    report.status = 'resolved';
    report.updatedAt = Date.now();
    await report.save();

    res.status(200).json({ message: 'Trip deleted and report resolved successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting trip', error: error.message });
  }
};

const updateReportStatus = async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status } = req.body;

    if (!['pending', 'reviewed', 'resolved'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const report = await Report.findByIdAndUpdate(
      reportId,
      { status, updatedAt: Date.now() },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    res.status(200).json({ message: 'Report status updated', report });
  } catch (error) {
    res.status(500).json({ message: 'Error updating report status', error: error.message });
  }
};

module.exports = {
  submitReport,
  getAllReports,
  deleteReportedTrip,
  updateReportStatus
};
