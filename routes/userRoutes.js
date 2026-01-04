const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User'); // Adjust path to your model
// Assume you have middleware to verify JWT and attach user to req.user
const verifyToken = require('../middleware/authMiddleware'); 

// 1. GET User Profile
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password'); // Don't return password
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// 2. UPDATE Profile Info
router.put('/profile', verifyToken, async (req, res) => {
  const { name, email, phone, address, avatar } = req.body;

  try {
    const user = await User.findById(req.user.id);

    if (user) {
      // Check if email is being changed and if it's taken
      if (email && email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
          return res.status(400).json({ message: 'Email already in use' });
        }
        user.email = email;
      }

      user.name = name || user.name;
      user.phone = phone || user.phone;
      user.address = address || user.address;
      user.avatar = avatar || user.avatar;

      const updatedUser = await user.save();
      
      // Return updated info without password
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        address: updatedUser.address,
        avatar: updatedUser.avatar,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. CHANGE Password
router.put('/password', verifyToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  try {
    const user = await User.findById(req.user.id);

    if (user && (await bcrypt.compare(currentPassword, user.password))) {
      // Hash new password
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
      
      await user.save();
      res.json({ message: 'Password updated successfully' });
    } else {
      res.status(401).json({ message: 'Invalid current password' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. DELETE Account
router.delete('/delete', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (user) {
      await User.deleteOne({ _id: user._id });
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;