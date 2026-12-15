const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    serviceNumber: {
      type: String,
      trim: true,
      default: '',
    },
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true,
    },
    features: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      required: [true, 'Service image is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
