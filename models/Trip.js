const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
    driver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    vehicle: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true
    },
    departure: {
        address: {
            type: String,
            required: [true, 'L\'adresse de départ est requise']
        },
        city: {
            type: String,
            required: true
        },
        coordinates: {
            type: {
                type: String,
                enum: ['Point'],
                default: 'Point'
            },
            coordinates: {
                type: [Number], // [longitude, latitude]
                index: '2dsphere'
            }
        }
    },
    arrival: {
        address: {
            type: String,
            required: [true, 'L\'adresse d\'arrivée est requise']
        },
        city: {
            type: String,
            required: true
        },
        coordinates: {
            type: {
                type: String,
                enum: ['Point'],
                default: 'Point'
            },
            coordinates: {
                type: [Number] // [longitude, latitude]
            }
        }
    },
    departureDate: {
        type: Date,
        required: [true, 'La date de départ est requise']
    },
    departureTime: {
        type: String,
        required: [true, 'L\'heure de départ est requise']
    },
    estimatedArrivalTime: String,
    distance: {
        type: Number, // in kilometers
        min: 0
    },
    duration: {
        type: Number, // in minutes
        min: 0
    },
    price: {
        type: Number,
        required: [true, 'Le prix est requis'],
        min: 0
    },
    seats: {
        type: Number,
        required: [true, 'Le nombre de places est requis'],
        min: 1,
        max: 8
    },
    seatsAvailable: {
        type: Number,
        required: true
    },
    features: [{
        type: String,
        enum: ['air_conditioning', 'wifi', 'music', 'non_smoking', 'pets', 'large_trunk', 'phone_charger']
    }],
    preferences: {
        smokingAllowed: { type: Boolean, default: false },
        petsAllowed: { type: Boolean, default: false },
        musicAllowed: { type: Boolean, default: true },
        chattingAllowed: { type: Boolean, default: true }
    },
    status: {
        type: String,
        enum: ['pending', 'active', 'in_progress', 'completed', 'cancelled'],
        default: 'pending'
    },
    bookings: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking'
    }],
    notes: {
        type: String,
        maxlength: 500
    },
    recurring: {
        isRecurring: { type: Boolean, default: false },
        frequency: {
            type: String,
            enum: ['daily', 'weekly', 'monthly']
        },
        endDate: Date
    },
    featured: {
        type: Boolean,
        default: false
    },
    views: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Index for geospatial queries
tripSchema.index({ 'departure.coordinates': '2dsphere' });
tripSchema.index({ 'arrival.coordinates': '2dsphere' });

// Index for search optimization
tripSchema.index({ departureDate: 1, status: 1 });
tripSchema.index({ 'departure.city': 1, 'arrival.city': 1 });

// Update seatsAvailable when trip is created
tripSchema.pre('save', function (next) {
    if (this.isNew) {
        this.seatsAvailable = this.seats;
    }
    next();
});

// Virtual for route display
tripSchema.virtual('route').get(function () {
    return `${this.departure.city} → ${this.arrival.city}`;
});

module.exports = mongoose.model('Trip', tripSchema);
