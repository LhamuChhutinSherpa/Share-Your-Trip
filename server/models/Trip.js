const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  coverImage: {
    type: String,
    default: null
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  itinerary: [{
    day: Number,
    title: String,
    description: String,
    activities: [String],
    image: {
      type: String,
      default: null
    }
  }],
  isPublic: {
    type: Boolean,
    default: true
  },
  isBookable: {
    type: Boolean,
    default: false
  },
  companyName: {
    type: String,
    default: null
  },
  companyPhone: {
    type: String,
    default: null
  },
  companyGmail: {
    type: String,
    default: null
  },
  companyPan: {
    type: String,
    default: null
  },
  companyLocation: {
    type: String,
    default: null
  },
  totalBudget: {
    type: Number,
    default: null
  },
  groupSize: {
    type: Number,
    default: null
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    text: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Trip', tripSchema);
