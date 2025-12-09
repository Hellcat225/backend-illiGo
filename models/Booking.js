const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    trip: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trip',
        required: true
    },
    passenger: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    seatsBooked: {
        type: Number,
        required: [true, 'Le nombre de places est requis'],
        min: 1
    },
    totalPrice: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed', 'refunded'],
        default: 'pending'
    },
    payment: {
        method: {
            type: String,
            enum: ['cash', 'orange_money', 'mtn_money', 'wave', 'card'],
            required: true
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed', 'refunded'],
            default: 'pending'
        },
        transactionId: String,
        paidAt: Date
    },
    pickupPoint: {
        address: String,
        notes: String
    },
    dropoffPoint: {
        address: String,
        notes: String
    },
    passengerNotes: {
        type: String,
        maxlength: 300
    },
    rating: {
        score: {
            type: Number,
            min: 1,
            max: 5
        },
        comment: {
            type: String,
            maxlength: 500
        },
        createdAt: Date
    },
    cancellation: {
        cancelledBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        reason: String,
        cancelledAt: Date
    }
}, {
    timestamps: true
});

// Index for queries
bookingSchema.index({ passenger: 1, status: 1 });
bookingSchema.index({ createdAt: -1 });

// Prevent duplicate bookings (unique compound index)
bookingSchema.index({ trip: 1, passenger: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);
