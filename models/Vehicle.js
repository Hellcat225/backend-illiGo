const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    brand: {
        type: String,
        required: [true, 'La marque est requise'],
        trim: true
    },
    model: {
        type: String,
        required: [true, 'Le modèle est requis'],
        trim: true
    },
    year: {
        type: Number,
        required: [true, 'L\'année est requise'],
        min: 1990,
        max: new Date().getFullYear() + 1
    },
    color: {
        type: String,
        required: [true, 'La couleur est requise']
    },
    licensePlate: {
        type: String,
        required: [true, 'La plaque d\'immatriculation est requise'],
        unique: true,
        uppercase: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['sedan', 'suv', 'compact', 'van', 'luxury'],
        default: 'sedan'
    },
    seats: {
        type: Number,
        required: [true, 'Le nombre de places est requis'],
        min: 1,
        max: 8
    },
    features: [{
        type: String,
        enum: ['air_conditioning', 'wifi', 'music', 'non_smoking', 'pets', 'large_trunk', 'phone_charger']
    }],
    photos: [{
        url: String,
        public_id: String
    }],
    insurance: {
        company: String,
        policyNumber: String,
        expiryDate: Date,
        verified: { type: Boolean, default: false }
    },
    technicalControl: {
        lastDate: Date,
        nextDate: Date,
        verified: { type: Boolean, default: false }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isVerified: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Virtual for vehicle display name
vehicleSchema.virtual('displayName').get(function () {
    return `${this.brand} ${this.model} • ${this.color} • ${this.year}`;
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
