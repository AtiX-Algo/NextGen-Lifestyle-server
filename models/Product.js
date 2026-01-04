const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true }, // e.g., "Electronics", "Clothing"
  image: { type: String, required: true }, // URL to image
  
  // For Recommendations & Analytics
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  salesCount: { type: Number, default: 0 }, // Tracks popularity
  views: { type: Number, default: 0 },      // Tracks interest
  
  // Inventory (Shourov will use this)
  countInStock: { type: Number, required: true, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);