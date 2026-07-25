const express = require("express");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, checkProductOwnership } = require("../middleware/auth");
const roleGuard = require("../middleware/roleGuard");
const upload = require("../middleware/upload");

const router = express.Router();

// Public
router.get("/", getProducts);
router.get("/:id", getProductById);

// Admin or salesperson can create
router.post(
  "/",
  protect,
  roleGuard("admin", "salesperson"),
  upload.single("image"),
  createProduct
);

// Admin or owning salesperson only (enforced by checkProductOwnership)
router.put(
  "/:id",
  protect,
  roleGuard("admin", "salesperson"),
  checkProductOwnership,
  upload.single("image"),
  updateProduct
);
router.delete(
  "/:id",
  protect,
  roleGuard("admin", "salesperson"),
  checkProductOwnership,
  deleteProduct
);

module.exports = router;
