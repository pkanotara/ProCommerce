require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");
const connectDB = require("../config/db");

const reassign = async () => {
  try {
    await connectDB();
    console.log("Reassigning all products to seller joe (c@gmail.com)...\n");

    let seller = await User.findOne({ email: "c@gmail.com" });
    if (!seller) {
      seller = await User.findOne({ role: "salesperson" });
    }
    if (!seller) {
      console.error("Seller account not found.");
      process.exit(1);
    }

    console.log(`Found seller account: ${seller.name} (${seller.email}) - ID: ${seller._id}`);

    // Update ALL products in MongoDB to belong to this seller ID
    const result = await Product.updateMany({}, { $set: { sellerId: seller._id } });

    console.log(`Successfully reassigned ${result.modifiedCount || result.matchedCount} products to seller ${seller.name} (${seller.email}).`);

    // Verify product count
    const totalCount = await Product.countDocuments({ sellerId: seller._id });
    console.log(`Seller ${seller.name} now owns ${totalCount} total products in MongoDB.`);

    process.exit(0);
  } catch (err) {
    console.error("Reassignment failed:", err.message);
    process.exit(1);
  }
};

reassign();
