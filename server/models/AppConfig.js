const mongoose = require('mongoose');

const appConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default'
    },
    nearExpiryThresholdDays: {
      type: Number,
      required: true,
      default: 3,
      min: 1,
      max: 30
    },
    weights: {
      expiryCloseness: { type: Number, default: 0.4 },
      purchaseHistory: { type: Number, default: 0.3 },
      popularity: { type: Number, default: 0.2 },
      discountPercentage: { type: Number, default: 0.1 }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('AppConfig', appConfigSchema);
