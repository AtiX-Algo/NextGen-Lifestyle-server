const express = require('express');
const router = express.Router();

// --- MOCK DATA ---
const products = [
  { id: 1, name: "Premium Jacket", price: 120, stock: 5, image: "🧥", sizes: ["M", "L"], colors: ["Black", "Blue"] },
  { id: 2, name: "Running Shoes", price: 85, stock: 2, image: "👟", sizes: ["9", "10"], colors: ["White"] },
  { id: 3, name: "Classic Watch", price: 250, stock: 0, image: "⌚", sizes: ["One Size"], colors: ["Silver"] },
];

let cart = [];
let wishlist = [];

// --- MOCK DELIVERY STATUS (NEW) ---
// Change "currentStep" to test: 
// 0=Processing, 1=Packed, 2=Shipped, 3=Out for Delivery, 4=Delivered
const mockDelivery = {
  orderId: "ORD-998877",
  currentStep: 2, 
  estimatedDate: "2025-12-20"
};

// GET all products
router.get('/products', (req, res) => {
  res.json(products);
});

// GET cart
router.get('/cart', (req, res) => {
  res.json(cart);
});

// GET Delivery Status (NEW)
router.get('/delivery', (req, res) => {
  res.json(mockDelivery);
});

// POST (Add to Cart)
router.post('/cart', (req, res) => {
  const { productId, size, color } = req.body;
  const product = products.find(p => p.id === productId);

  if (!product) return res.status(404).json({ message: "Product not found" });
  if (product.stock <= 0) return res.status(400).json({ message: "Out of stock" });

  const existingItem = cart.find(item => item.id === productId && item.size === size && item.color === color);

  if (existingItem) {
    if (existingItem.quantity + 1 > product.stock) {
      return res.status(400).json({ message: "Max stock reached" });
    }
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, size, color, quantity: 1 });
  }
  res.json(cart);
});

// PUT (Update Quantity)
router.put('/cart/:id', (req, res) => {
  const { id } = req.params;
  const { type } = req.body; // Expecting 'inc' or 'dec' from frontend

  // Find the item in the cart
  const item = cart.find(i => i.id === parseInt(id));
  
  if (!item) {
    return res.status(404).json({ message: "Item not found in cart" });
  }

  // Find the original product to check stock limits
  const product = products.find(p => p.id === item.id);

  if (type === 'inc') {
    // Increase quantity only if stock permits
    if (item.quantity < product.stock) {
      item.quantity += 1;
    } else {
      return res.status(400).json({ message: `Max stock reached (Only ${product.stock} available)` });
    }
  } else if (type === 'dec') {
    // Decrease quantity but stop at 1
    if (item.quantity > 1) {
      item.quantity -= 1;
    }
  }
  
  res.json(cart);
});

// DELETE (Remove from Cart)
router.delete('/cart/:id', (req, res) => {
  const { id } = req.params;
  // Removes item by ID
  cart = cart.filter(item => item.id !== parseInt(id));
  res.json(cart);
});

// POST (Toggle Wishlist)
router.post('/wishlist', (req, res) => {
  const { productId } = req.body;
  const product = products.find(p => p.id === productId);
  
  const exists = wishlist.find(w => w.id === productId);
  if (exists) {
    wishlist = wishlist.filter(w => w.id !== productId);
  } else {
    wishlist.push(product);
  }
  res.json(wishlist);
});

module.exports = router;