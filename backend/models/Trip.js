const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  tripNumber: {
    type: String,
    required: true,
    unique: true
  },
  route: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: true
  },
  shuttle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shuttle',
    required: true
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    required: true
  },
  scheduledStartTime: {
    type: Date,
    required: true
  },
  scheduledEndTime: {
    type: Date,
    required: true
  },
  actualStartTime: Date,
  actualEndTime: Date,
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled', 'delayed'],
    default: 'scheduled'
  },
  currentStop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stop'
  },
  stopsCompleted: [{
    stop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stop'
    },
    scheduledTime: Date,
    actualArrivalTime: Date,
    delayMinutes: Number
  }],
  passengerCount: {
    type: Number,
    default: 0
  },
  distanceCovered: {
    type: Number, // in kilometers
    default: 0
  },
  averageSpeed: {
    type: Number, // km/h
    default: 0
  },
  delays: [{
    reason: String,
    duration: Number, // minutes
    timestamp: Date
  }],
  eta: {
    nextStop: {
      stopId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Stop'
      },
      estimatedArrival: Date,
      estimatedDelayMinutes: Number
    },
    finalDestination: {
      estimatedArrival: Date,
      estimatedDelayMinutes: Number
    }
  },
  fuelConsumed: Number,
  notes: String
}, {
  timestamps: true
});

// Indexes for efficient queries
tripSchema.index({ tripNumber: 1 });
tripSchema.index({ status: 1 });
tripSchema.index({ scheduledStartTime: 1 });
tripSchema.index({ shuttle: 1, status: 1 });
tripSchema.index({ driver: 1, status: 1 });

module.exports = mongoose.model('Trip', tripSchema);
