import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI === "placeholder") {
    console.log("⚠️  MongoDB URI not set — skipping DB connection");
    return;
  }

  try {
    // ─── Mongoose Configuration ────────────────
    mongoose.set("strictQuery", true);

    // ─── Connect to Database ───────────────────
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "mystore",
      serverSelectionTimeoutMS: 30000,  // 10 ثواني timeout
      socketTimeoutMS: 45000,            // 45 ثانية socket timeout
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // ─── Connection Event Listeners ────────────
    mongoose.connection.on("disconnected", () => {
      console.log("⚠️  MongoDB disconnected");
    });

    mongoose.connection.on("error", (err) => {
      console.error(`❌ MongoDB error: ${err.message}`);
    });

  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;