const dns = require("dns");
const mongoose = require("mongoose");

// Node.js v18+ defaults to the system stub resolver (127.0.0.1) which
// frequently blocks or drops SRV queries on corporate networks, WSL,
// Docker, and certain Windows configurations.  This causes the
// "querySrv ECONNREFUSED" error when connecting to MongoDB Atlas via
// the +srv URI scheme.  Overriding to well-known public resolvers
// before the first Mongoose call fixes the issue at the application
// layer without requiring any OS-level or network configuration change.
dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
