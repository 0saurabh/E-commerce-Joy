const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const {
      items,
      address,
      paymentMethod,
      paymentStatus,
      status,
      subtotal,
      shipping,
      discount,
      total,
      razorpayOrderId,
      razorpayPaymentId,
    } = req.body;

    if (!items || items.length === 0) {
      res.status(400);
      throw new Error("No order items provided");
    }

    // 1. Verify and decrement product stock levels
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        res.status(404);
        throw new Error(`Product not found: ${item.name}`);
      }
      if (product.stock < item.quantity) {
        res.status(400);
        throw new Error(`Insufficient stock for product: ${item.name}. Available: ${product.stock}`);
      }
    }

    // Decrement stock levels
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity },
      });
    }

    // 2. Create the order
    const order = new Order({
      userId: req.user._id,
      userName: req.user.name,
      items,
      address,
      paymentMethod,
      paymentStatus: paymentMethod === "razorpay" ? "paid" : (paymentStatus || "pending"),
      status: status || "processing",
      subtotal,
      shipping,
      discount,
      total,
      razorpayOrderId,
      razorpayPaymentId,
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    next(error);
  }
});

// @desc    Get logged in user orders
// @route   GET /api/orders/me
// @access  Private
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
router.get("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

// @desc    Update order status / payment status
// @route   PATCH /api/orders/:id
// @access  Private/Admin
router.patch("/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    // Allow updating status and paymentStatus
    if (req.body.status) order.status = req.body.status;
    if (req.body.paymentStatus) order.paymentStatus = req.body.paymentStatus;

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
