const Booking = require('../models/Booking');
const Trip = require('../models/Trip');
const User = require('../models/User');

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
    try {
        const { tripId, seatsBooked, paymentMethod, pickupPoint, dropoffPoint, passengerNotes } = req.body;

        // Get trip
        const trip = await Trip.findById(tripId);

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trajet non trouvé'
            });
        }

        // Check if enough seats available
        if (trip.seatsAvailable < seatsBooked) {
            return res.status(400).json({
                success: false,
                message: `Seulement ${trip.seatsAvailable} place(s) disponible(s)`
            });
        }

        // Check if user already booked this trip
        const existingBooking = await Booking.findOne({
            trip: tripId,
            passenger: req.user.id
        });

        if (existingBooking) {
            return res.status(400).json({
                success: false,
                message: 'Vous avez déjà réservé ce trajet'
            });
        }

        // Calculate total price
        const totalPrice = trip.price * seatsBooked;

        // Create booking
        const booking = await Booking.create({
            trip: tripId,
            passenger: req.user.id,
            seatsBooked,
            totalPrice,
            payment: {
                method: paymentMethod,
                status: 'pending'
            },
            pickupPoint,
            dropoffPoint,
            passengerNotes
        });

        // Update trip seats
        trip.seatsAvailable -= seatsBooked;
        trip.bookings.push(booking._id);
        await trip.save();

        // Update user stats
        await User.findByIdAndUpdate(req.user.id, {
            $inc: { tripsAsPassenger: 1 }
        });

        const populatedBooking = await Booking.findById(booking._id)
            .populate('trip')
            .populate('passenger', 'firstName lastName avatar phone');

        res.status(201).json({
            success: true,
            message: 'Réservation créée avec succès',
            data: populatedBooking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get user's bookings
// @route   GET /api/bookings/my-bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ passenger: req.user.id })
            .populate({
                path: 'trip',
                populate: {
                    path: 'driver vehicle',
                    select: 'firstName lastName avatar rating phone brand model color'
                }
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate({
                path: 'trip',
                populate: {
                    path: 'driver vehicle'
                }
            })
            .populate('passenger', 'firstName lastName avatar phone email');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Réservation non trouvée'
            });
        }

        // Make sure user is booking owner or trip driver
        if (booking.passenger._id.toString() !== req.user.id &&
            booking.trip.driver.toString() !== req.user.id &&
            req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                message: 'Non autorisé'
            });
        }

        res.status(200).json({
            success: true,
            data: booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
// @access  Private
exports.updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const booking = await Booking.findById(req.params.id).populate('trip');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Réservation non trouvée'
            });
        }

        // Only driver or admin can update status
        if (booking.trip.driver.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                message: 'Non autorisé'
            });
        }

        booking.status = status;
        await booking.save();

        res.status(200).json({
            success: true,
            message: 'Statut mis à jour',
            data: booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate('trip');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Réservation non trouvée'
            });
        }

        // Only passenger can cancel their booking
        if (booking.passenger.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Non autorisé'
            });
        }

        // Update booking
        booking.status = 'cancelled';
        booking.cancellation = {
            cancelledBy: req.user.id,
            reason: req.body.reason,
            cancelledAt: Date.now()
        };
        await booking.save();

        // Return seats to trip
        const trip = await Trip.findById(booking.trip._id);
        trip.seatsAvailable += booking.seatsBooked;
        await trip.save();

        res.status(200).json({
            success: true,
            message: 'Réservation annulée',
            data: booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Add rating to booking
// @route   PUT /api/bookings/:id/rate
// @access  Private
exports.rateBooking = async (req, res) => {
    try {
        const { score, comment } = req.body;

        const booking = await Booking.findById(req.params.id).populate('trip');

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Réservation non trouvée'
            });
        }

        // Only passenger can rate
        if (booking.passenger.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Non autorisé'
            });
        }

        // Check if trip is completed
        if (booking.status !== 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Vous ne pouvez noter qu\'un trajet terminé'
            });
        }

        // Add rating
        booking.rating = {
            score,
            comment,
            createdAt: Date.now()
        };
        await booking.save();

        // Update driver rating
        const driver = await User.findById(booking.trip.driver);
        const newTotalRatings = driver.totalRatings + 1;
        const newRating = ((driver.rating * driver.totalRatings) + score) / newTotalRatings;

        driver.rating = newRating;
        driver.totalRatings = newTotalRatings;
        await driver.save();

        res.status(200).json({
            success: true,
            message: 'Note ajoutée avec succès',
            data: booking
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
