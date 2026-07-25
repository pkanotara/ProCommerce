/**
 * Seed script — creates test accounts for each role.
 * Run:  node src/utils/seed.js
 *
 * WARNING: This drops existing users with these emails and recreates them.
 */
require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });
const mongoose = require("mongoose");
const User = require("../models/User");
const connectDB = require("../config/db");

const seedUsers = [
  {
    name: "Admin User",
    email: "admin@BuyNow.com",
    password: "Admin@123",
    role: "admin",
  },
  {
    name: "Sales Person",
    email: "sales@BuyNow.com",
    password: "Sales@123",
    role: "salesperson",
  },
  {
    name: "Regular User",
    email: "user@BuyNow.com",
    password: "User@123",
    role: "user",
  },
];

const seed = async () => {
  try {
    await connectDB();
    console.log("Seeding test accounts...\n");

    for (const userData of seedUsers) {
      // Remove existing user with this email (for re-runnability)
      await User.deleteOne({ email: userData.email });

      const user = await User.create(userData);
      console.log(
        `  ✔ Created ${user.role.padEnd(12)} | ${user.email.padEnd(24)} | password: ${userData.password}`
      );
    }

    console.log("\nSeed complete. You can now log in with the accounts above.");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
};

seed();
