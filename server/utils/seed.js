import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

dotenv.config();

const seed = async () => {
  try {
    await connectDB();

    await Product.deleteMany();
    await User.deleteMany({ role: "admin" });

    await Product.insertMany(PRODUCTS);

    // ❌ مفيش bcrypt هنا (model بيعملها)
    await User.create({
      name: "Admin",
      email: "admin@mystore.com",
      password: "admin123456",
      role: "admin",
    });

    console.log("✅ Seed done");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();