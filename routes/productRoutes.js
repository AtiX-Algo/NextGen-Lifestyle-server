const express = require('express');
const router = express.Router();
const { getRecommendations } = require('../controllers/productController');

router.get('/recommendations', getRecommendations);

module.exports = router;