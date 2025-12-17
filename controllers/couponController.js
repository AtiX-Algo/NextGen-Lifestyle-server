const Coupon = require('../models/Coupon');

// @desc    Get all active coupons (For the scrollable list)
// @route   GET /api/coupons
const getCoupons = async (req, res) => {
  try {
    const today = new Date();
    // Find active coupons that haven't expired
    const coupons = await Coupon.find({ 
      isActive: true,
      expirationDate: { $gte: today } 
    });
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Verify and Apply Coupon
// @route   POST /api/coupons/apply
const applyCoupon = async (req, res) => {
  try {
    const { code, cartTotal } = req.body;

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    // 1. Check if coupon exists
    if (!coupon) {
      return res.status(404).json({ message: 'Invalid Coupon Code' });
    }

    // 2. Check if expired
    if (new Date() > coupon.expirationDate || !coupon.isActive) {
      return res.status(400).json({ message: 'Coupon has expired' });
    }

    // 3. Check minimum spend
    if (cartTotal < coupon.minPurchaseAmount) {
      return res.status(400).json({ 
        message: `You need to spend at least ${coupon.minPurchaseAmount} to use this.` 
      });
    }

    // 4. Calculate Discount
    let discount = (cartTotal * coupon.discountPercentage) / 100;

    // 5. Check Max Discount Cap
    if (coupon.maxDiscountAmount > 0 && discount > coupon.maxDiscountAmount) {
      discount = coupon.maxDiscountAmount;
    }

    res.json({
      success: true,
      code: coupon.code,
      discountAmount: discount,
      newTotal: cartTotal - discount,
      message: `${coupon.code} applied! You saved ${discount}`
    });

  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a Coupon (For Admin/You to test)
const createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json(coupon);
  } catch (error) {
    res.status(400).json({ message: 'Could not create coupon' });
  }
};




// @desc    Delete a Coupon
// @route   DELETE /api/coupons/:id
const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    await coupon.deleteOne();
    res.json({ message: 'Coupon removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = { getCoupons, applyCoupon, createCoupon, deleteCoupon };