const Trip = require('../models/Trip');
const Shuttle = require('../models/Shuttle');

// @desc    Get all trips
// @route   GET /api/trips
// @access  Public
exports.getAllTrips = async (req, res) => {
  try {
    const { status, date } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      query.scheduledStartTime = {
        $gte: startDate,
        $lt: endDate
      };
    }

    const trips = await Trip.find(query)
      .populate('route')
      .populate('shuttle')
      .populate('driver')
      .populate('currentStop')
      .sort({ scheduledStartTime: -1 })
      .limit(100);
    
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single trip
// @route   GET /api/trips/:id
// @access  Public
exports.getTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('route')
      .populate('shuttle')
      .populate('driver')
      .populate('currentStop')
      .populate('stopsCompleted.stop');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new trip
// @route   POST /api/trips
// @access  Private (Admin)
exports.createTrip = async (req, res) => {
  try {
    const trip = await Trip.create(req.body);
    
    // Update shuttle status
    await Shuttle.findByIdAndUpdate(req.body.shuttle, { 
      status: 'active',
      assignedRoute: req.body.route
    });

    const populatedTrip = await Trip.findById(trip._id)
      .populate('route shuttle driver');

    res.status(201).json(populatedTrip);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update trip
// @route   PUT /api/trips/:id
// @access  Private
exports.updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('route shuttle driver currentStop');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    res.json(trip);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Start trip
// @route   PUT /api/trips/:id/start
// @access  Private (Driver)
exports.startTrip = async (req, res) => {
  try {
    const trip = await Trip.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'in_progress',
        actualStartTime: new Date()
      },
      { new: true }
    ).populate('route shuttle driver');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Update shuttle status
    await Shuttle.findByIdAndUpdate(trip.shuttle._id, { status: 'active' });

    res.json(trip);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Complete trip
// @route   PUT /api/trips/:id/complete
// @access  Private (Driver)
exports.completeTrip = async (req, res) => {
  try {
    const trip = await Trip.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'completed',
        actualEndTime: new Date()
      },
      { new: true }
    ).populate('route shuttle driver');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Update shuttle status
    await Shuttle.findByIdAndUpdate(trip.shuttle._id, { status: 'inactive' });

    res.json(trip);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get active trips
// @route   GET /api/trips/status/active
// @access  Public
exports.getActiveTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ status: 'in_progress' })
      .populate('route shuttle driver currentStop');
    
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
