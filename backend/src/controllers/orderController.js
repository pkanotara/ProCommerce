const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

// @route GET /api/orders/mine  (any logged-in user)
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate("items.productId", "name images")
      .sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/orders/seller  (salesperson - only orders containing their products)
const getSellerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ "items.sellerId": req.user._id })
      .populate("items.productId", "name images")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    // Trim each order down to only the line items this seller owns
    const scoped = orders.map((order) => {
      const myItems = (order.items || []).filter(
        (item) => item.sellerId && item.sellerId.toString() === req.user._id.toString()
      );
      return {
        _id: order._id,
        userId: order.userId,
        status: order.status,
        paymentVerified: order.paymentVerified,
        createdAt: order.createdAt,
        items: myItems,
        mySubtotal: myItems.reduce(
          (sum, i) => sum + (i.price || 0) * (i.quantity || 1),
          0
        ),
      };
    });

    res.status(200).json({ orders: scoped });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/orders/all  (admin - all orders)
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("items.productId", "name images")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/orders/stats  (admin)
const getOrderStats = async (req, res, next) => {
  try {
    const [totalProducts, totalUsers, orders] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Order.find({ paymentVerified: true }),
    ]);

    const totalOrders = orders.length;
    const totalSales = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    res.status(200).json({
      totalProducts,
      totalUsers,
      totalOrders,
      totalSales,
    });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/orders/:id/status (salesperson or admin)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "pending",
      "accepted",
      "packed",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();

    res.status(200).json({ message: "Order status updated", order });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/orders/revenue-over-time?period=week|month|year (admin or salesperson)
const getRevenueOverTime = async (req, res, next) => {
  try {
    const period = req.query.period || "month";
    const now = new Date();
    let startDate;

    if (period === "week") {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
    } else if (period === "year") {
      startDate = new Date(now);
      startDate.setFullYear(now.getFullYear() - 1);
    } else {
      // default month
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
    }

    const matchStage = {
      paymentVerified: true,
      createdAt: { $gte: startDate },
    };

    // Scope to seller if not admin
    if (req.user.role === "salesperson") {
      matchStage["items.sellerId"] = req.user._id;
    }

    const groupFormat =
      period === "year" ? "%Y-%m" : "%Y-%m-%d";

    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          date: "$_id",
          revenue: 1,
          orders: 1,
        },
      },
    ];

    // For seller, recalculate revenue from only their items
    if (req.user.role === "salesperson") {
      const orders = await Order.find(matchStage).lean();
      const dailyMap = {};

      orders.forEach((order) => {
        const dateKey =
          period === "year"
            ? `${order.createdAt.getFullYear()}-${String(order.createdAt.getMonth() + 1).padStart(2, "0")}`
            : order.createdAt.toISOString().slice(0, 10);

        const sellerRevenue = (order.items || [])
          .filter((item) => item.sellerId && item.sellerId.toString() === req.user._id.toString())
          .reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);

        if (!dailyMap[dateKey]) {
          dailyMap[dateKey] = { date: dateKey, revenue: 0, orders: 0 };
        }
        dailyMap[dateKey].revenue += sellerRevenue;
        dailyMap[dateKey].orders += 1;
      });

      const data = Object.values(dailyMap).sort((a, b) =>
        a.date.localeCompare(b.date)
      );
      return res.status(200).json({ data });
    }

    const data = await Order.aggregate(pipeline);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/orders/status-breakdown (admin or salesperson)
const getOrderStatusBreakdown = async (req, res, next) => {
  try {
    const matchStage = {};

    if (req.user.role === "salesperson") {
      matchStage["items.sellerId"] = req.user._id;
    }

    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: "$_id",
          count: 1,
        },
      },
    ];

    const data = await Order.aggregate(pipeline);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMyOrders,
  getSellerOrders,
  getAllOrders,
  getOrderStats,
  updateOrderStatus,
  getRevenueOverTime,
  getOrderStatusBreakdown,
};
