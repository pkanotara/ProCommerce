const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Product = require("../models/Product");

// Verifies the JWT from the Authorization header and attaches the user to req.user
const protect = async (req, res, next) => {
  try {
    let token;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    if (!token) {
      return res
        .status(401)
        .json({ message: "Not authorized, no token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id || decoded.userId);

    if (!user) {
      return res
        .status(401)
        .json({ message: "Not authorized, user no longer exists" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Not authorized, invalid or expired token" });
  }
};

// Ensures a Sales Person can only modify/delete their own products.
// Admin bypasses this check. Must run AFTER `protect`.
const checkProductOwnership = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (req.user.role === "admin") {
      req.product = product;
      return next();
    }

    if (
      req.user.role === "salesperson" &&
      product.sellerId.toString() === req.user._id.toString()
    ) {
      req.product = product;
      return next();
    }

    return res
      .status(403)
      .json({ message: "You do not have permission to modify this product" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Server error checking product ownership" });
  }
};

module.exports = { protect, checkProductOwnership };
