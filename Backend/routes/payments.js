const express = require("express");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Initialize Razorpay SDK instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_SsGVQCqas4tMon",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "nSG561x1hOcFkUTi54QQ26RF",
});

// @desc    Create Razorpay order for checkout
// @route   POST /api/payments/razorpay/create-order
// @access  Private
router.post("/razorpay/create-order", requireAuth, async (req, res, next) => {
  try {
    const { amount } = req.body; // Expected in Rupees

    if (!amount || isNaN(amount)) {
      res.status(400);
      throw new Error("Please provide a valid transaction amount");
    }

    const options = {
      amount: Math.round(amount * 100), // convert to paise
      currency: "INR",
      receipt: `receipt_tt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    
    if (!order) {
      res.status(500);
      throw new Error("Failed to initialize payment gateway order");
    }

    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Verify Razorpay payment signature
// @route   POST /api/payments/razorpay/verify
// @access  Private
router.post("/razorpay/verify", requireAuth, async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      res.status(400);
      throw new Error("Missing verification credentials");
    }

    // Cryptographic signature verification using HMAC SHA256
    const shasum = crypto.createHmac(
      "sha256",
      process.env.RAZORPAY_KEY_SECRET || "nSG561x1hOcFkUTi54QQ26RF"
    );
    shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const digest = shasum.digest("hex");

    if (digest === razorpay_signature) {
      res.json({ verified: true, message: "Payment verified successfully" });
    } else {
      res.status(400).json({
        verified: false,
        message: "Payment authentication failed: signature mismatch",
      });
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;
