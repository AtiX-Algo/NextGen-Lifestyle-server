const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // --- ATIK'S PART (Auth) ---
  name: {
    type: String,
    required: [true, 'Please add a name']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false // password not returned in queries
  },

  // ---  (Roles & Permissions) ---
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },

  // --- (Profile Details) ---
  phone: {
    type: String,
    default: ''
  },
  address: {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    zipCode: { type: String, default: '' },
    country: { type: String, default: '' }
  },
  profileImage: {
    type: String,
    default: ''
  },

  // --- ATIK'S SECURITY PART (OTP) ---
  isVerified: {
    type: Boolean,
    default: false
  },
  otp: {
    type: String,
  },
  otpExpires: {
    type: Date,
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
