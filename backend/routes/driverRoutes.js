const express = require('express');
const router = express.Router();
const {
  getAllDrivers,
  getDriver,
  updateDriver,
  deleteDriver,
  getAvailableDrivers,
  updateDutyStatus
} = require('../controllers/driverController');
const { protect, adminOnly, driverOrAdmin } = require('../middleware/auth');

router.get('/', protect, adminOnly, getAllDrivers);
router.get('/status/available', protect, adminOnly, getAvailableDrivers);
router.get('/:id', protect, driverOrAdmin, getDriver);
router.put('/:id', protect, adminOnly, updateDriver);
router.put('/:id/duty', protect, driverOrAdmin, updateDutyStatus);
router.delete('/:id', protect, adminOnly, deleteDriver);

module.exports = router;
