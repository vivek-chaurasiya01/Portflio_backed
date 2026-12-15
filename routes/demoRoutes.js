const express = require('express');
const {
  createDemoBooking,
  getDemoBookings,
  updateDemoStatus,
  deleteDemoBooking,
} = require('../controllers/demoController');
const { protectAdmin } = require('../middleware/authMiddleware');
const {
  requireFields,
  requireDbConnection,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDbConnection);

router
  .route('/')
  .get(protectAdmin, getDemoBookings)
  .post(requireFields(['name', 'email']), createDemoBooking);

router
  .route('/:id')
  .patch(protectAdmin, requireFields(['status']), updateDemoStatus)
  .delete(protectAdmin, deleteDemoBooking);

module.exports = router;
