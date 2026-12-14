import mongoose from "mongoose";

const recommendationLogSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  score: {
    type: Number,
    required: true,
  },
  aiMessage: {
    type: String,
    required: true,
  },
  flashHeadline: {
    type: String,
    default: "Daily Fresh Flash",
  },
  flashTag: {
    type: String,
    default: "Peak Freshness",
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

recommendationLogSchema.index({ userId: 1, productId: 1, createdAt: -1 });

export const RecommendationLog = mongoose.model("RecommendationLog", recommendationLogSchema);
