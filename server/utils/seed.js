import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import User from "../models/User.js";
import connectDB from "../config/db.js";
import bcrypt from "bcryptjs";


dotenv.config();

const PRODUCTS = [
  {
    title: "Wireless Headphones Pro",
    price: 99.99,
    category: "electronics",
    rating: { rate: 4.5, count: 120 },
    image: "/images/headphones.jpg",
    description: "High quality wireless headphones with noise cancellation.",
    stock: 50,
  },
  {
    title: "Smart Watch Series X",
    price: 149.99,
    category: "electronics",
    rating: { rate: 4.2, count: 89 },
    image: "/images/watch.jpg",
    description: "Smart watch with health tracking and GPS.",
    stock: 30,
  },
  {
    title: "Running Shoes Ultra",
    price: 79.99,
    category: "clothing",
    rating: { rate: 4.7, count: 200 },
    image: "/images/shoes.jpg",
    description: "Lightweight running shoes for professional athletes.",
    stock: 100,
  },
  {
    title: "Casual Backpack",
    price: 59.99,
    category: "accessories",
    rating: { rate: 4.3, count: 150 },
    image: "/images/backpack.jpg",
    description: "Durable backpack for everyday use.",
    stock: 75,
  },
  {
    title: "Men's Slim Fit Shirt",
    price: 39.99,
    category: "clothing",
    rating: { rate: 4.1, count: 95 },
    image: "/images/shirt.jpg",
    description: "Classic slim fit shirt for formal occasions.",
    stock: 60,
  },
  {
    title: "Women's Jacket",
    price: 89.99,
    category: "clothing",
    rating: { rate: 4.6, count: 180 },
    image: "/images/jacket.jpg",
    description: "Warm and stylish jacket for winter.",
    stock: 40,
  },
  {
    title: "Gold Bracelet",
    price: 199.99,
    category: "jewelery",
    rating: { rate: 4.8, count: 60 },
    image: "/images/bracelet.jpg",
    description: "Elegant gold bracelet for special occasions.",
    stock: 20,
  },
  {
    title: "USB-C Hard Drive",
    price: 64.99,
    category: "electronics",
    rating: { rate: 4.4, count: 110 },
    image: "/images/harddrive.jpg",
    description: "Portable hard drive with fast USB-C connection.",
    stock: 80,
  },
];

const ADMIN_USER = {
  name: "Admin",
  email: "admin@mystore.com",
  password: "admin123456",
  role: "admin",
};

const seed = async () => {
  try {
    await connectDB();
    console.log("✅ Connected to MongoDB");

    // مسح البيانات القديمة
    await Product.deleteMany({});
    await User.deleteMany({ role: "admin" });
    console.log("🗑️  Old data cleared");

    // إضافة المنتجات
    const products = await Product.insertMany(PRODUCTS);
    console.log(`✅ ${products.length} products seeded`);

    // إضافة Admin user
    const hashedPassword = await bcrypt.hash(ADMIN_USER.password, 12);
    await User.create({ ...ADMIN_USER, password: hashedPassword });
    console.log("✅ Admin user created");
    console.log("   Email: admin@mystore.com");
    console.log("   Password: admin123456");

    console.log("\n🎉 Seed completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed Error:", error.message);
    process.exit(1);
  }
};

seed();