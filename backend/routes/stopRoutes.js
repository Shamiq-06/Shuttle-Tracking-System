const express = require('express');
const router = express.Router();
const {
  getAllStops,
  getStop,
  createStop,
  updateStop,
  deleteStop,
  getNearbyStops
} = require('../controllers/stopController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getAllStops);
router.get('/nearby', getNearbyStops);
router.get('/:id', getStop);
router.post('/', protect, adminOnly, createStop);
router.put('/:id', protect, adminOnly, updateStop);
router.delete('/:id', protect, adminOnly, deleteStop);

module.exports = router;
