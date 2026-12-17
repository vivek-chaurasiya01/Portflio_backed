const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Reviewer name is required'],
      trim: true,
    },
    role: {
      type: String,
      trim: true,
      default: 'Client',
    },
    company: {
      type: String,
      trim: true,
      default: '',
    },
    reviewerType: {
      type: String,
      enum: ['Client', 'Employee'],
      default: 'Client',
    },
    projectName: {
      type: String,
      trim: true,
      default: '',
    },
    rating: {
      type: Number,
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      default: 5,
    },
    message: {
      type: String,
      required: [true, 'Review message is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
