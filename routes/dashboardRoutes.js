const express = require('express');
const { getDashboardStats } = require('../controllers/dashboardController');

const router = express.Router();

const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/').get(protect, authorize('admin'), getDashboardStats);

module.exports = router;
