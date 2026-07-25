const crypto = require("crypto");
const razorpay = require("../config/razorpay");
const Cart = require("../models/Cart");
const Order = require("../models/Order");

// @route POST /api/payment/create-order
// Backend computes the amount from the user's actual cart - NEVER trust an
// amount sent from the client, or a user could pay ₹1 for a ₹10,000 cart.
const createOrder = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id }).populate(
      "items.productId"
    );

    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const validItems = cart.items.filter((item) => item.productId);
    if (validItems.length === 0) {
      return res.status(400).json({ message: "Cart has no valid products" });
    }

    const totalAmount = validItems.reduce(
      (sum, item) => sum + (item.productId.price || 0) * item.quantity,
      0
    );

    if (totalAmount <= 0) {
      return res.status(400).json({ message: "Invalid cart total" });
    }

    // Razorpay receipt field MUST be no more than 40 characters
    const receipt = `rcp_${req.user._id.toString().slice(-10)}_${Date.now()}`;

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100), // paise
      currency: "INR",
      receipt,
    });

    res.status(200).json({
      razorpayOrder,
      keyId: process.env.RAZORPAY_KEY_ID,
      amount: totalAmount,
    });
  } catch (err) {
    console.error("Razorpay createOrder error:", err);
    res.status(err.statusCode || 500).json({
      message: err.description || err.message || "Failed to create Razorpay order",
    });
  }
};

// @route POST /api/payment/verify
// { razorpay_order_id, razorpay_payment_id, razorpay_signature }
const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res
        .status(400)
        .json({ message: "Missing payment verification fields" });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const isValid = expectedSignature === razorpay_signature;

    if (!isValid) {
      return res
        .status(400)
        .json({ message: "Payment verification failed - invalid signature" });
    }

    // Signature verified - now rebuild the order from the CURRENT cart server-side.
    const cart = await Cart.findOne({ userId: req.user._id }).populate(
      "items.productId"
    );
    if (!cart || !cart.items || cart.items.length === 0) {
      return res
        .status(400)
        .json({ message: "Cart is empty, cannot create order" });
    }

    const validItems = cart.items.filter((item) => item.productId);
    const items = validItems.map((item) => ({
      productId: item.productId._id,
      quantity: item.quantity,
      price: item.productId.price,
      sellerId: item.productId.sellerId || req.user._id,
    }));

    const totalAmount = items.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0
    );

    const order = await Order.create({
      userId: req.user._id,
      items,
      totalAmount,
      status: "processing",
      paymentVerified: true,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    // Automatically decrement product stock in MongoDB
    const Product = require("../models/Product");
    for (const item of validItems) {
      await Product.findByIdAndUpdate(item.productId._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear the cart only after the order is safely recorded
    cart.items = [];
    await cart.save();

    res.status(201).json({ message: "Payment verified, order placed", order });
  } catch (err) {
    console.error("Razorpay verifyPayment error:", err);
    res.status(500).json({
      message: err.message || "Payment verification failed",
    });
  }
};

module.exports = { createOrder, verifyPayment };
