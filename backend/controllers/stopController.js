const Stop = require('../models/Stop');

// @desc    Get all stops
// @route   GET /api/stops
// @access  Public
exports.getAllStops = async (req, res) => {
  try {
    const stops = await Stop.find({ isActive: true }).sort({ name: 1 });
    res.json(stops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single stop
// @route   GET /api/stops/:id
// @access  Public
exports.getStop = async (req, res) => {
  try {
    const stop = await Stop.findById(req.params.id);

    if (!stop) {
      return res.status(404).json({ message: 'Stop not found' });
    }

    res.json(stop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new stop
// @route   POST /api/stops
// @access  Private (Admin)
exports.createStop = async (req, res) => {
  try {
    const stop = await Stop.create(req.body);
    res.status(201).json(stop);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update stop
// @route   PUT /api/stops/:id
// @access  Private (Admin)
exports.updateStop = async (req, res) => {
  try {
    const stop = await Stop.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!stop) {
      return res.status(404).json({ message: 'Stop not found' });
    }

    res.json(stop);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete stop
// @route   DELETE /api/stops/:id
// @access  Private (Admin)
exports.deleteStop = async (req, res) => {
  try {
    const stop = await Stop.findByIdAndDelete(req.params.id);

    if (!stop) {
      return res.status(404).json({ message: 'Stop not found' });
    }

    res.json({ message: 'Stop deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get nearby stops
// @route   GET /api/stops/nearby
// @access  Public
exports.getNearbyStops = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 1000 } = req.query;

    if (!longitude || !latitude) {
      return res.status(400).json({ message: 'Please provide longitude and latitude' });
    }

    const stops = await Stop.find({
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    });

    res.json(stops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
