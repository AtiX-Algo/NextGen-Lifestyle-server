require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const couponRoutes = require('./routes/couponRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const productRoutes = require('./routes/productRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Build MongoDB URI using .env values
const MONGO_URI = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_CLUSTER}.mongodb.net/${process.env.DB_NAME}?retryWrites=true&w=majority`;

// Database Connection
mongoose.connect(MONGO_URI)
  .then(() => console.log(' MongoDB Connected'))
  .catch((err) => console.error(' MongoDB Connection Error:', err));





// Routes
app.use('/api/auth', authRoutes); //
app.use('/api/coupons', couponRoutes);
app.use('/api/payment', paymentRoutes);


app.use('/api/products', productRoutes);









// Health Route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Backend is connected to Frontend!' });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
