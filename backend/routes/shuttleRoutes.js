const express = require('express');
const router = express.Router();
const {
  getAllShuttles,
  getShuttle,
  createShuttle,
  updateShuttle,
  deleteShuttle,
  getActiveShuttles,
  getNearbyShuttles
} = require('../controllers/shuttleController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getAllShuttles);
router.get('/status/active', getActiveShuttles);
router.get('/nearby', getNearbyShuttles);
router.get('/:id', getShuttle);
router.post('/', protect, adminOnly, createShuttle);
router.put('/:id', protect, adminOnly, updateShuttle);
router.delete('/:id', protect, adminOnly, deleteShuttle);

module.exports = router;
