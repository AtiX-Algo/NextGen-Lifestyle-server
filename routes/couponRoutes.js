const express = require('express');
const router = express.Router();
const { getCoupons, applyCoupon, createCoupon, deleteCoupon } = require('../controllers/couponController');
const { protect, admin } = require('../middleware/authMiddleware'); // <--- Import Security

// Public Routes (Users need these)
router.get('/', getCoupons);
router.post('/apply', applyCoupon);

// Admin Routes (Protected)
// Only Logged-in Admins can create or delete
router.post('/create', protect, admin, createCoupon);
router.delete('/:id', protect, admin, deleteCoupon); 

module.exports = router;