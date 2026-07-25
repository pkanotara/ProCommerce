const express = require("express");
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
} = require("../controllers/cartController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect); // every cart route requires a logged-in user

router.get("/", getCart);
router.post("/:productId", addToCart);
router.put("/:productId", updateCartItem);
router.delete("/:productId", removeCartItem);

module.exports = router;
