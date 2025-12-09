const express = require('express');
const router = express.Router();
const {
    getTrips,
    getTrip,
    createTrip,
    updateTrip,
    deleteTrip,
    getMyTrips
} = require('../controllers/tripController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getTrips);
router.get('/:id', getTrip);

// Protected routes
router.post('/', protect, authorize('driver', 'admin'), createTrip);
router.put('/:id', protect, updateTrip);
router.delete('/:id', protect, deleteTrip);
router.get('/driver/my-trips', protect, authorize('driver', 'admin'), getMyTrips);

module.exports = router;
