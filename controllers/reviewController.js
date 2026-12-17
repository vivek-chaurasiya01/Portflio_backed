const Review = require('../models/Review');

/**
 * Submit a new Client or Employee review (defaults to pending until Admin approves).
 * POST /api/reviews
 */
const createReview = async (req, res, next) => {
  try {
    const {
      name,
      role,
      company,
      reviewerType,
      projectName,
      rating,
      message,
    } = req.body;

    const numericRating = Math.min(5, Math.max(1, Number(rating) || 5));
    const normalizedType = reviewerType === 'Employee' ? 'Employee' : 'Client';

    const review = await Review.create({
      name,
      role: (role || (normalizedType === 'Employee' ? 'Team Member' : 'Client')).trim(),
      company: (company || '').trim(),
      reviewerType: normalizedType,
      projectName: (projectName || '').trim(),
      rating: numericRating,
      message,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been submitted and will be visible once approved by Admin.',
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List approved reviews for the public portfolio website.
 * GET /api/reviews
 */
const getApprovedReviews = async (req, res, next) => {
  try {
    const filter = { status: 'approved' };
    if (req.query.reviewerType && ['Client', 'Employee'].includes(req.query.reviewerType)) {
      filter.reviewerType = req.query.reviewerType;
    }

    const reviews = await Review.find(filter).sort({ createdAt: -1 });

    const averageRating = reviews.length
      ? Number(
          (reviews.reduce((sum, item) => sum + (item.rating || 5), 0) / reviews.length).toFixed(1)
        )
      : 5.0;

    res.status(200).json({
      success: true,
      count: reviews.length,
      averageRating,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all reviews (pending, approved, rejected) for Admin moderation.
 * GET /api/reviews/admin
 */
const getAllReviewsAdmin = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    const [reviews, pendingCount, approvedCount, rejectedCount] = await Promise.all([
      Review.find(filter).sort({ createdAt: -1 }),
      Review.countDocuments({ status: 'pending' }),
      Review.countDocuments({ status: 'approved' }),
      Review.countDocuments({ status: 'rejected' }),
    ]);

    res.status(200).json({
      success: true,
      count: reviews.length,
      counts: {
        all: pendingCount + approvedCount + rejectedCount,
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
      },
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Approve, reject, or reset a review's status (Admin only).
 * PATCH /api/reviews/:id
 */
const updateReviewStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      res.status(404);
      throw new Error('Review not found');
    }

    res.status(200).json({
      success: true,
      message: `Review marked as ${status}`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a review by ID (Admin only).
 * DELETE /api/reviews/:id
 */
const deleteReview = async (req, res, next) => {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      throw new Error('Review not found');
    }

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getApprovedReviews,
  getAllReviewsAdmin,
  updateReviewStatus,
  deleteReview,
};
