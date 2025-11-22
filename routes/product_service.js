const express = require('express');
const router = express.Router();
const Product = require('../models/Product')

router.get('/products', async (req, res) => {
  try {
    const products = await Product.find().select("-__v"); // optional cleanup
    res.status(200).json(products);
  } catch (err) {
    console.error("GET PRODUCTS ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
