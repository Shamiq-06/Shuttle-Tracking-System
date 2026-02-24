const mongoose = require('mongoose');

const trackingSchema = new mongoose.Schema({
  shuttle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shuttle',
    required: true
  },
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip'
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  heading: {
    type: Number, // Direction in degrees (0-360)
    default: 0
  },
  speed: {
    type: Number, // km/h
    default: 0
  },
  accuracy: {
    type: Number, // GPS accuracy in meters
    default: 10
  },
  altitude: Number, // meters
  timestamp: {
    type: Date,
    default: Date.now,
    required: true
  },
  batteryLevel: Number, // percentage
  networkType: {
    type: String,
    enum: ['wifi', '4g', '5g', '3g', 'offline']
  }
}, {
  timestamps: true
});

// Geospatial index
trackingSchema.index({ location: '2dsphere' });
trackingSchema.index({ shuttle: 1, timestamp: -1 });
trackingSchema.index({ trip: 1, timestamp: -1 });

// TTL index to auto-delete old tracking data after 7 days
trackingSchema.index({ timestamp: 1 }, { expireAfterSeconds: 604800 });

module.exports = mongoose.model('Tracking', trackingSchema);
