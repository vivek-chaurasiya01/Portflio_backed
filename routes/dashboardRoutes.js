const express = require('express');
const {
  getDashboardSummary,
  getReports,
} = require('../controllers/dashboardController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { requireDbConnection } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDbConnection, protectAdmin);

router.get('/summary', getDashboardSummary);
router.get('/reports', getReports);

module.exports = router;
