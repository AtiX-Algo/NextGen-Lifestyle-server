const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true, // Auto-convert "save10" to "SAVE10"
    trim: true
  },
  description: {
    type: String, // e.g., "Winter Sale - 10% Off"
    required: true
  },
  discountPercentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  maxDiscountAmount: {
    type: Number, // Cap the discount (e.g., max 500 BDT off)
    default: 0 // 0 means no limit
  },
  minPurchaseAmount: {
    type: Number,
    default: 0
  },
  expirationDate: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Coupon', couponSchema);