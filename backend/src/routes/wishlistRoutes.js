const express = require("express");
const {
  toggleWishlist,
  removeFromWishlist,
  getWishlist,
} = require("../controllers/wishlistController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/", getWishlist);
router.post("/:productId", toggleWishlist);
router.delete("/:productId", removeFromWishlist);

module.exports = router;
