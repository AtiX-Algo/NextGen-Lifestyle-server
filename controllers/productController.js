const Product = require('../models/Product');

// @desc    Get Recommendations
// @route   GET /api/products/recommendations
const getRecommendations = async (req, res) => {
  try {
    // Strategy 1: "Trending" (Top Sales)
    // We grab top 3 items sorted by salesCount
    const trending = await Product.find({}).sort({ salesCount: -1 }).limit(3);

    // Strategy 2: "New Arrivals" (Newest Created)
    const newArrivals = await Product.find({}).sort({ createdAt: -1 }).limit(3);

    // Strategy 3: "Similar to Views" (Contextual)
    // If frontend sends ?category=Electronics, we show Electronics
    let similar = [];
    if (req.query.category) {
        similar = await Product.find({ 
            category: req.query.category,
            _id: { $ne: req.query.currentId } // Don't recommend the item I'm currently looking at
        }).limit(4);
    }

    res.json({ trending, newArrivals, similar });

  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { getRecommendations };