const express = require("express");
const router = express.Router();

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const mongoose = require("mongoose");

// Add to Cart
router.post("/", async (req, res) => {
  try {
    const { userName, productId, quantity } = req.body;

    if (!userName || !productId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Valid userName, productId and quantity required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const cart = new Cart({ userName, productId, quantity });
    await cart.save();

    res.status(201).json({
      message: "Product added to cart",
      cart
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get User Cart
router.get("/:userName", async (req, res) => {
  try {
    const cart = await Cart.find({
      userName: req.params.userName
    }).populate("productId");

    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Cart Quantity
router.put("/:id", async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid cart ID" });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const cart = await Cart.findByIdAndUpdate(
      req.params.id,
      { quantity },
      { new: true, runValidators: true }
    );

    if (!cart) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Cart Item
router.delete("/:id", async (req, res) => {
  try {
    const cart = await Cart.findByIdAndDelete(req.params.id);

    if (!cart) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    res.json({ message: "Cart item deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;