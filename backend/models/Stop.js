const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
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
  address: {
    type: String,
    required: true
  },
  landmark: String,
  stopType: {
    type: String,
    enum: ['designated', 'on-demand', 'temporary'],
    default: 'designated'
  },
  facilities: [{
    type: String,
    enum: ['shelter', 'seating', 'lighting', 'wheelchair_access']
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  averageWaitTime: {
    type: Number, // in minutes
    default: 5
  }
}, {
  timestamps: true
});

// Create geospatial index for location-based queries
stopSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Stop', stopSchema);
