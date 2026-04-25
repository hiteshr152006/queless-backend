const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    avgServiceTime: {
      type: Number,
      required: true,
      default: 5,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    operatorCount: {
      type: Number,
      default: 1,
    },
    maxQueueSize: {
      type: Number,
      default: 100,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Business', businessSchema);
