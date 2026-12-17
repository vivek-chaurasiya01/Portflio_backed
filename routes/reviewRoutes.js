const express = require('express');
const {
  createReview,
  getApprovedReviews,
  getAllReviewsAdmin,
  updateReviewStatus,
  deleteReview,
} = require('../controllers/reviewController');
const { protectAdmin } = require('../middleware/authMiddleware');
const {
  requireFields,
  requireDbConnection,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(requireDbConnection);

router.get('/admin', protectAdmin, getAllReviewsAdmin);

router
  .route('/')
  .get(getApprovedReviews)
  .post(requireFields(['name', 'message']), createReview);

router
  .route('/:id')
  .patch(protectAdmin, requireFields(['status']), updateReviewStatus)
  .delete(protectAdmin, deleteReview);

module.exports = router;
