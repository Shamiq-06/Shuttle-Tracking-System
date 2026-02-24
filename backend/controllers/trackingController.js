const Tracking = require('../models/Tracking');
const Shuttle = require('../models/Shuttle');
const Trip = require('../models/Trip');
const Route = require('../models/Route');

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Calculate ETA
const calculateETA = (distance, averageSpeed) => {
  if (!averageSpeed || averageSpeed === 0) {
    averageSpeed = 30; // Default speed in km/h
  }
  const hours = distance / averageSpeed;
  const minutes = Math.round(hours * 60);
  return minutes;
};

// @desc    Update shuttle location
// @route   POST /api/tracking/update
// @access  Private (Driver)
exports.updateLocation = async (req, res) => {
  try {
    const { shuttleId, tripId, latitude, longitude, heading, speed, accuracy, altitude } = req.body;

    // Validate coordinates
    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    // Create tracking record
    const tracking = await Tracking.create({
      shuttle: shuttleId,
      trip: tripId,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      heading: heading || 0,
      speed: speed || 0,
      accuracy: accuracy || 10,
      altitude: altitude || 0,
      timestamp: new Date()
    });

    // Update shuttle's current location
    await Shuttle.findByIdAndUpdate(shuttleId, {
      currentLocation: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      heading: heading || 0,
      speed: speed || 0,
      lastUpdated: new Date()
    });

    // If trip exists, calculate and update ETA
    if (tripId) {
      const trip = await Trip.findById(tripId).populate('route currentStop');
      
      if (trip && trip.route) {
        const route = await Route.findById(trip.route._id).populate('stops.stopId');
        
        // Find next stop
        const currentStopIndex = route.stops.findIndex(
          s => s.stopId._id.toString() === trip.currentStop?._id?.toString()
        );
        
        const nextStopIndex = currentStopIndex + 1;
        
        if (nextStopIndex < route.stops.length) {
          const nextStop = route.stops[nextStopIndex].stopId;
          const distance = calculateDistance(
            latitude,
            longitude,
            nextStop.location.coordinates[1],
            nextStop.location.coordinates[0]
          );
          
          const etaMinutes = calculateETA(distance, speed || 30);
          const estimatedArrival = new Date(Date.now() + etaMinutes * 60000);
          
          // Determine delay
          const scheduledTime = route.stops[nextStopIndex].estimatedTime;
          const currentElapsed = Math.round((new Date() - trip.actualStartTime) / 60000);
          const delayMinutes = currentElapsed - scheduledTime;
          
          // Update trip ETA
          await Trip.findByIdAndUpdate(tripId, {
            'eta.nextStop': {
              stopId: nextStop._id,
              estimatedArrival,
              estimatedDelayMinutes: Math.max(0, delayMinutes)
            },
            status: delayMinutes > 5 ? 'delayed' : 'in_progress'
          });
        }
      }
    }

    // Emit real-time update via Socket.IO
    const io = req.app.get('io');
    io.to(`shuttle_${shuttleId}`).emit('location_update', {
      shuttleId,
      latitude,
      longitude,
      heading: heading || 0,
      speed: speed || 0,
      timestamp: new Date().toISOString()
    });

    res.json({ 
      success: true,
      message: 'Location updated successfully',
      tracking
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get shuttle tracking history
// @route   GET /api/tracking/shuttle/:shuttleId
// @access  Public
exports.getShuttleTracking = async (req, res) => {
  try {
    const { shuttleId } = req.params;
    const { startTime, endTime, limit = 100 } = req.query;

    let query = { shuttle: shuttleId };

    if (startTime && endTime) {
      query.timestamp = {
        $gte: new Date(startTime),
        $lte: new Date(endTime)
      };
    }

    const tracking = await Tracking.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json(tracking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get trip tracking
// @route   GET /api/tracking/trip/:tripId
// @access  Public
exports.getTripTracking = async (req, res) => {
  try {
    const tracking = await Tracking.find({ trip: req.params.tripId })
      .sort({ timestamp: 1 });

    res.json(tracking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get real-time shuttle location
// @route   GET /api/tracking/shuttle/:shuttleId/current
// @access  Public
exports.getCurrentLocation = async (req, res) => {
  try {
    const shuttle = await Shuttle.findById(req.params.shuttleId)
      .populate('assignedRoute')
      .populate('assignedDriver');

    if (!shuttle) {
      return res.status(404).json({ message: 'Shuttle not found' });
    }

    // Get latest tracking record
    const latestTracking = await Tracking.findOne({ shuttle: req.params.shuttleId })
      .sort({ timestamp: -1 });

    res.json({
      shuttle,
      currentLocation: shuttle.currentLocation,
      heading: shuttle.heading,
      speed: shuttle.speed,
      lastUpdated: shuttle.lastUpdated,
      latestTracking
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all active shuttles locations
// @route   GET /api/tracking/active
// @access  Public
exports.getAllActiveLocations = async (req, res) => {
  try {
    const activeShuttles = await Shuttle.find({ status: 'active' })
      .populate('assignedRoute')
      .populate('assignedDriver')
      .select('vehicleNumber currentLocation heading speed lastUpdated assignedRoute assignedDriver');

    res.json(activeShuttles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
