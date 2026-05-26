import { v2 as cloudinary } from "cloudinary";

const connectCloudinary = async () => {
  try {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const result = await cloudinary.api.ping();

    if (result.status === "ok") {
      console.log("✅ Cloudinary connected");
    }
  } catch (error) {
    console.error("❌ Cloudinary connection failed:", error.message);
    throw error;
  }
};

export default connectCloudinary;