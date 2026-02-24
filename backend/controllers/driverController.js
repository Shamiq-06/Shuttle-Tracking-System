const Driver = require('../models/Driver');

// @desc    Get all drivers
// @route   GET /api/drivers
// @access  Private (Admin)
exports.getAllDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find().populate('currentShuttle').sort({ firstName: 1 });
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single driver
// @route   GET /api/drivers/:id
// @access  Private
exports.getDriver = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id).populate('currentShuttle');

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update driver
// @route   PUT /api/drivers/:id
// @access  Private (Admin)
exports.updateDriver = async (req, res) => {
  try {
    // Remove password from update if included
    delete req.body.password;

    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('currentShuttle');

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json(driver);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete driver
// @route   DELETE /api/drivers/:id
// @access  Private (Admin)
exports.deleteDriver = async (req, res) => {
  try {
    const driver = await Driver.findByIdAndDelete(req.params.id);

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json({ message: 'Driver deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get available drivers
// @route   GET /api/drivers/status/available
// @access  Private (Admin)
exports.getAvailableDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find({ 
      status: 'active',
      onDuty: false
    }).populate('currentShuttle');
    
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update driver duty status
// @route   PUT /api/drivers/:id/duty
// @access  Private
exports.updateDutyStatus = async (req, res) => {
  try {
    const { onDuty } = req.body;

    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { onDuty },
      { new: true }
    ).populate('currentShuttle');

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json(driver);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
