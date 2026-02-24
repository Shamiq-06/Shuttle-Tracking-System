const Shuttle = require('../models/Shuttle');
const Tracking = require('../models/Tracking');

// @desc    Get all shuttles
// @route   GET /api/shuttles
// @access  Public
exports.getAllShuttles = async (req, res) => {
  try {
    const shuttles = await Shuttle.find()
      .populate('assignedRoute')
      .populate('assignedDriver')
      .sort({ vehicleNumber: 1 });
    
    res.json(shuttles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single shuttle
// @route   GET /api/shuttles/:id
// @access  Public
exports.getShuttle = async (req, res) => {
  try {
    const shuttle = await Shuttle.findById(req.params.id)
      .populate('assignedRoute')
      .populate('assignedDriver');

    if (!shuttle) {
      return res.status(404).json({ message: 'Shuttle not found' });
    }

    res.json(shuttle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new shuttle
// @route   POST /api/shuttles
// @access  Private (Admin)
exports.createShuttle = async (req, res) => {
  try {
    const shuttle = await Shuttle.create(req.body);
    res.status(201).json(shuttle);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update shuttle
// @route   PUT /api/shuttles/:id
// @access  Private (Admin)
exports.updateShuttle = async (req, res) => {
  try {
    const shuttle = await Shuttle.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedRoute assignedDriver');

    if (!shuttle) {
      return res.status(404).json({ message: 'Shuttle not found' });
    }

    res.json(shuttle);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete shuttle
// @route   DELETE /api/shuttles/:id
// @access  Private (Admin)
exports.deleteShuttle = async (req, res) => {
  try {
    const shuttle = await Shuttle.findByIdAndDelete(req.params.id);

    if (!shuttle) {
      return res.status(404).json({ message: 'Shuttle not found' });
    }

    res.json({ message: 'Shuttle deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get active shuttles
// @route   GET /api/shuttles/status/active
// @access  Public
exports.getActiveShuttles = async (req, res) => {
  try {
    const shuttles = await Shuttle.find({ status: 'active' })
      .populate('assignedRoute')
      .populate('assignedDriver');
    
    res.json(shuttles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get nearby shuttles
// @route   GET /api/shuttles/nearby
// @access  Public
exports.getNearbyShuttles = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 5000 } = req.query;

    if (!longitude || !latitude) {
      return res.status(400).json({ message: 'Please provide longitude and latitude' });
    }

    const shuttles = await Shuttle.find({
      status: 'active',
      currentLocation: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    }).populate('assignedRoute assignedDriver');

    res.json(shuttles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
