
const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const Order = require("../models/order");
const Product = require("../models/Product");

// POST: Place a new order
router.post("/", async (req, res) => {
    try {
        const { userName, products } = req.body;

        if (!userName || !Array.isArray(products) || products.length === 0) {
            return res.status(400).json({
                message: "userName and products are required"
            });
        }

        let totalAmount = 0;
        const orderProducts = [];

        for (const item of products) {
            if (
                !item.productId ||
                !mongoose.Types.ObjectId.isValid(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ) {
                return res.status(400).json({
                    message: "Valid productId and quantity are required"
                });
            }

            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    message: "Product not found: " + item.productId
                });
            }

            const subtotal = product.price * item.quantity;
            totalAmount += subtotal;

            orderProducts.push({
                productId: product._id,
                productName: product.name,
                price: product.price,
                quantity: item.quantity,
                subtotal: subtotal
            });
        }

        const order = new Order({
            userName,
            products: orderProducts,
            totalAmount
        });

        await order.save();

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET: Retrieve all orders
router.get("/", async (req, res) => {
    try {
        const orders = await Order.find().populate("products.productId");

        res.status(200).json(orders);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET: Retrieve order by ID
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await Order.findById(req.params.id)
            .populate("products.productId");

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json(order);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
