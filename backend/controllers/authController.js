const jwt = require('jsonwebtoken');
const Driver = require('../models/Driver');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// @desc    Login driver/admin
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find driver and include password
    const driver = await Driver.findOne({ email }).select('+password');

    if (!driver) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await driver.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(driver._id);

    res.json({
      _id: driver._id,
      firstName: driver.firstName,
      lastName: driver.lastName,
      email: driver.email,
      role: driver.role,
      employeeId: driver.employeeId,
      token
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register new driver/admin
// @route   POST /api/auth/register
// @access  Private (Admin only)
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, licenseNumber, licenseExpiry, employeeId, role } = req.body;

    // Check if driver exists
    const driverExists = await Driver.findOne({ $or: [{ email }, { employeeId }, { licenseNumber }] });

    if (driverExists) {
      return res.status(400).json({ message: 'Driver with this email, employee ID, or license already exists' });
    }

    // Create driver
    const driver = await Driver.create({
      firstName,
      lastName,
      email,
      password,
      phone,
      licenseNumber,
      licenseExpiry,
      employeeId,
      role: role || 'driver'
    });

    const token = generateToken(driver._id);

    res.status(201).json({
      _id: driver._id,
      firstName: driver.firstName,
      lastName: driver.lastName,
      email: driver.email,
      role: driver.role,
      employeeId: driver.employeeId,
      token
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current driver profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const driver = await Driver.findById(req.user._id).populate('currentShuttle');
    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
