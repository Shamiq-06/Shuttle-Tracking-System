const express = require('express');
const router = express.Router();
const {
  getAllRoutes,
  getRoute,
  createRoute,
  updateRoute,
  deleteRoute,
  getRoutesByStop
} = require('../controllers/routeController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', getAllRoutes);
router.get('/:id', getRoute);
router.get('/stop/:stopId', getRoutesByStop);
router.post('/', protect, adminOnly, createRoute);
router.put('/:id', protect, adminOnly, updateRoute);
router.delete('/:id', protect, adminOnly, deleteRoute);

module.exports = router;
