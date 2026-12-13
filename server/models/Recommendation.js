const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    score: {
      type: Number,
      required: true
    },
    scoreBreakdown: {
      expiryCloseness: Number,
      purchaseHistory: Number,
      popularity: Number,
      discountPercentage: Number
    },
    message: {
      type: String,
      required: true
    },
    source: {
      type: String,
      enum: ['gemini', 'fallback'],
      default: 'fallback'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recommendation', recommendationSchema);
