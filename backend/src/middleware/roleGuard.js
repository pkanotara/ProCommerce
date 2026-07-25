// Factory function that restricts a route to specific roles.
// Usage: roleGuard("admin", "salesperson")
const roleGuard = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized" });
    }
    const userRole = (req.user.role || "").toLowerCase().trim();
    const allowed = allowedRoles.map((r) => r.toLowerCase().trim());
    if (!allowed.includes(userRole)) {
      return res.status(403).json({
        message: `Forbidden: role '${req.user.role}' is not permitted to perform this action`,
      });
    }
    next();
  };
};

module.exports = roleGuard;
