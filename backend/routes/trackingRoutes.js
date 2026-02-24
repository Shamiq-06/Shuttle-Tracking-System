const express = require('express');
const router = express.Router();
const {
  updateLocation,
  getShuttleTracking,
  getTripTracking,
  getCurrentLocation,
  getAllActiveLocations
} = require('../controllers/trackingController');
const { protect, driverOrAdmin } = require('../middleware/auth');

router.post('/update', protect, driverOrAdmin, updateLocation);
router.get('/active', getAllActiveLocations);
router.get('/shuttle/:shuttleId', getShuttleTracking);
router.get('/shuttle/:shuttleId/current', getCurrentLocation);
router.get('/trip/:tripId', getTripTracking);

module.exports = router;
