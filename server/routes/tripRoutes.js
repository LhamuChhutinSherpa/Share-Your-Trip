const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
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
} = require('../controllers/tripController');

router.post('/', authMiddleware, upload.single('coverImage'), createTrip);
router.get('/my-trips', authMiddleware, getMyTrips);
router.get('/public', getAllPublicTrips);
router.get('/:id', getTripById);
router.put('/:id', authMiddleware, upload.single('coverImage'), updateTrip);
router.delete('/:id', authMiddleware, deleteTrip);
router.post('/:id/like', authMiddleware, likeTrip);
router.post('/:id/itinerary', authMiddleware, upload.single('image'), addItinerary);
router.put('/:id/itinerary/:itemIndex', authMiddleware, upload.single('image'), updateItinerary);
router.delete('/:id/itinerary/:itemIndex', authMiddleware, deleteItinerary);
router.post('/:id/comments', authMiddleware, addComment);
router.put('/:id/comments/:commentId', authMiddleware, updateComment);
router.delete('/:id/comments/:commentId', authMiddleware, deleteComment);

module.exports = router;
