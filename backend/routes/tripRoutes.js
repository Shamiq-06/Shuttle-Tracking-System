const express = require('express');
const router = express.Router();
const {
  getAllTrips,
  getTrip,
  createTrip,
  updateTrip,
  startTrip,
  completeTrip,
  getActiveTrips
} = require('../controllers/tripController');
const { protect, adminOnly, driverOrAdmin } = require('../middleware/auth');

router.get('/', getAllTrips);
router.get('/status/active', getActiveTrips);
router.get('/:id', getTrip);
router.post('/', protect, adminOnly, createTrip);
router.put('/:id', protect, driverOrAdmin, updateTrip);
router.put('/:id/start', protect, driverOrAdmin, startTrip);
router.put('/:id/complete', protect, driverOrAdmin, completeTrip);

module.exports = router;
