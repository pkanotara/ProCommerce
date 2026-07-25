const express = require("express");
const { getAllUsers, updateUserRole, updateUserStatus } = require("../controllers/adminController");
const { protect } = require("../middleware/auth");
const roleGuard = require("../middleware/roleGuard");

const router = express.Router();

router.use(protect, roleGuard("admin"));

router.get("/users", getAllUsers);
router.put("/users/:id/role", updateUserRole);
router.put("/users/:id/status", updateUserStatus);

module.exports = router;
