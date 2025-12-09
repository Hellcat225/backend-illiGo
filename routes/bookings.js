const express = require('express');
const router = express.Router();
const {
    createBooking,
    getMyBookings,
    getBooking,
    updateBookingStatus,
    cancelBooking,
    rateBooking
} = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.post('/', createBooking);
router.get('/my-bookings', getMyBookings);
router.get('/:id', getBooking);
router.put('/:id/status', updateBookingStatus);
router.put('/:id/cancel', cancelBooking);
router.put('/:id/rate', rateBooking);

module.exports = router;
