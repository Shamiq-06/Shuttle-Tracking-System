const mongoose = require('mongoose');

const shuttleSchema = new mongoose.Schema({
  vehicleNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  registrationNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  model: {
    type: String,
    required: true
  },
  manufacturer: String,
  year: Number,
  capacity: {
    seated: {
      type: Number,
      required: true
    },
    standing: {
      type: Number,
      default: 0
    }
  },
  features: [{
    type: String,
    enum: ['ac', 'wheelchair_accessible', 'wifi', 'gps', 'cctv', 'usb_charging']
  }],
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'out_of_service'],
    default: 'inactive'
  },
  currentLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [0, 0]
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
  assignedRoute: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route'
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver'
  },
  lastMaintenance: Date,
  nextMaintenance: Date,
  mileage: {
    type: Number, // in kilometers
    default: 0
  },
  fuelType: {
    type: String,
    enum: ['petrol', 'diesel', 'electric', 'hybrid'],
    default: 'diesel'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Geospatial index for location queries
shuttleSchema.index({ currentLocation: '2dsphere' });
shuttleSchema.index({ status: 1 });
shuttleSchema.index({ vehicleNumber: 1 });

module.exports = mongoose.model('Shuttle', shuttleSchema);
