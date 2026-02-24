const Route = require('../models/Route');
const Stop = require('../models/Stop');

// @desc    Get all routes
// @route   GET /api/routes
// @access  Public
exports.getAllRoutes = async (req, res) => {
  try {
    const routes = await Route.find({ isActive: true })
      .populate('stops.stopId')
      .sort({ routeNumber: 1 });
    
    res.json(routes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single route
// @route   GET /api/routes/:id
// @access  Public
exports.getRoute = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id)
      .populate('stops.stopId');

    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    res.json(route);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new route
// @route   POST /api/routes
// @access  Private (Admin)
exports.createRoute = async (req, res) => {
  try {
    const route = await Route.create(req.body);
    res.status(201).json(route);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update route
// @route   PUT /api/routes/:id
// @access  Private (Admin)
exports.updateRoute = async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('stops.stopId');

    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    res.json(route);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete route
// @route   DELETE /api/routes/:id
// @access  Private (Admin)
exports.deleteRoute = async (req, res) => {
  try {
    const route = await Route.findByIdAndDelete(req.params.id);

    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }

    res.json({ message: 'Route deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get routes by stop
// @route   GET /api/routes/stop/:stopId
// @access  Public
exports.getRoutesByStop = async (req, res) => {
  try {
    const routes = await Route.find({ 
      'stops.stopId': req.params.stopId,
      isActive: true 
    }).populate('stops.stopId');

    res.json(routes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
