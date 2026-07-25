const User = require("../models/User");

// @route GET /api/admin/users  (admin)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ users });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/admin/users/:id/role  { role }
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const normalizedRole = (role || "").toLowerCase().trim();
    if (!["admin", "salesperson", "user"].includes(normalizedRole)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // Prevent an admin from accidentally demoting themselves
    if (req.user._id.toString() === req.params.id && normalizedRole !== "admin") {
      return res
        .status(400)
        .json({ message: "You cannot change your own admin role" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: normalizedRole },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/admin/users/:id/status  { status }
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["Active", "Suspended"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, updateUserRole, updateUserStatus };
