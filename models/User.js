const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  address: { type: String },
  avatar: { type: String, default: 'https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);