const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  routeName: {
    type: String,
    required: true,
    trim: true
  },
  routeNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: String,
  stops: [{
    stopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stop',
      required: true
    },
    sequence: {
      type: Number,
      required: true
    },
    estimatedTime: {
      type: Number, // minutes from start
      required: true
    }
  }],
  routePath: {
    type: {
      type: String,
      enum: ['LineString'],
      default: 'LineString'
    },
    coordinates: [[Number]] // Array of [longitude, latitude] pairs
  },
  distance: {
    type: Number, // in kilometers
    required: true
  },
  averageDuration: {
    type: Number, // in minutes
    required: true
  },
  operatingHours: {
    start: {
      type: String, // Format: "HH:MM"
      required: true
    },
    end: {
      type: String, // Format: "HH:MM"
      required: true
    }
  },
  frequency: {
    type: Number, // minutes between shuttles
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  routeType: {
    type: String,
    enum: ['circular', 'linear', 'express'],
    default: 'linear'
  },
  color: {
    type: String,
    default: '#3498db' // Hex color for map display
  }
}, {
  timestamps: true
});

// Index for route lookup
routeSchema.index({ routeNumber: 1 });
routeSchema.index({ isActive: 1 });

module.exports = mongoose.model('Route', routeSchema);
