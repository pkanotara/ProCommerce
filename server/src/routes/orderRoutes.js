const express = require("express");
const {
  getMyOrders,
  getSellerOrders,
  getAllOrders,
  getOrderStats,
  updateOrderStatus,
  getRevenueOverTime,
  getOrderStatusBreakdown,
} = require("../controllers/orderController");
const { protect } = require("../middleware/auth");
const roleGuard = require("../middleware/roleGuard");

const router = express.Router();

router.use(protect);

router.get("/mine", getMyOrders);
router.get("/seller", roleGuard("salesperson", "admin"), getSellerOrders);
router.get("/all", roleGuard("admin"), getAllOrders);
router.get("/stats", roleGuard("admin"), getOrderStats);
router.get("/revenue-over-time", roleGuard("admin", "salesperson"), getRevenueOverTime);
router.get("/status-breakdown", roleGuard("admin", "salesperson"), getOrderStatusBreakdown);
router.put("/:id/status", roleGuard("salesperson", "admin"), updateOrderStatus);

module.exports = router;

