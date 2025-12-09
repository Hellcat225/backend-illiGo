const Trip = require('../models/Trip');
const Booking = require('../models/Booking');

// @desc    Get all trips with filters
// @route   GET /api/trips
// @access  Public
exports.getTrips = async (req, res) => {
    try {
        const { from, to, date, seats, maxPrice, status } = req.query;

        // Build query
        let query = {};

        if (from) {
            query['departure.city'] = { $regex: from, $options: 'i' };
        }

        if (to) {
            query['arrival.city'] = { $regex: to, $options: 'i' };
        }

        if (date) {
            const searchDate = new Date(date);
            const nextDay = new Date(searchDate);
            nextDay.setDate(nextDay.getDate() + 1);

            query.departureDate = {
                $gte: searchDate,
                $lt: nextDay
            };
        }

        if (seats) {
            query.seatsAvailable = { $gte: parseInt(seats) };
        }

        if (maxPrice) {
            query.price = { $lte: parseInt(maxPrice) };
        }

        query.status = status || 'active';

        // Execute query with pagination
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const startIndex = (page - 1) * limit;

        const trips = await Trip.find(query)
            .populate('driver', 'firstName lastName avatar rating totalRatings')
            .populate('vehicle')
            .sort({ departureDate: 1, createdAt: -1 })
            .skip(startIndex)
            .limit(limit);

        const total = await Trip.countDocuments(query);

        res.status(200).json({
            success: true,
            count: trips.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: trips
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get single trip
// @route   GET /api/trips/:id
// @access  Public
exports.getTrip = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id)
            .populate('driver', 'firstName lastName avatar rating totalRatings phone email bio')
            .populate('vehicle')
            .populate({
                path: 'bookings',
                populate: {
                    path: 'passenger',
                    select: 'firstName lastName avatar'
                }
            });

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trajet non trouvé'
            });
        }

        // Increment views
        trip.views += 1;
        await trip.save();

        res.status(200).json({
            success: true,
            data: trip
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Create new trip
// @route   POST /api/trips
// @access  Private (Driver only)
exports.createTrip = async (req, res) => {
    try {
        // Add driver to req.body
        req.body.driver = req.user.id;

        const trip = await Trip.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Trajet créé avec succès',
            data: trip
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update trip
// @route   PUT /api/trips/:id
// @access  Private (Driver - owner only)
exports.updateTrip = async (req, res) => {
    try {
        let trip = await Trip.findById(req.params.id);

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trajet non trouvé'
            });
        }

        // Make sure user is trip owner
        if (trip.driver.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                message: 'Non autorisé à modifier ce trajet'
            });
        }

        trip = await Trip.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            message: 'Trajet mis à jour avec succès',
            data: trip
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete trip
// @route   DELETE /api/trips/:id
// @access  Private (Driver - owner only)
exports.deleteTrip = async (req, res) => {
    try {
        const trip = await Trip.findById(req.params.id);

        if (!trip) {
            return res.status(404).json({
                success: false,
                message: 'Trajet non trouvé'
            });
        }

        // Make sure user is trip owner
        if (trip.driver.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                message: 'Non autorisé à supprimer ce trajet'
            });
        }

        await trip.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Trajet supprimé avec succès',
            data: {}
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get driver's trips
// @route   GET /api/trips/driver/my-trips
// @access  Private (Driver only)
exports.getMyTrips = async (req, res) => {
    try {
        const trips = await Trip.find({ driver: req.user.id })
            .populate('vehicle')
            .populate('bookings')
            .sort({ departureDate: -1 });

        res.status(200).json({
            success: true,
            count: trips.length,
            data: trips
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
