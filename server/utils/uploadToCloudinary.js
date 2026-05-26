import cloudinary from "../config/cloudinary.js";
import DatauriParser from "datauri/parser.js";
import path from "path";

const parser = new DatauriParser();

export const uploadToCloudinary = async (file, folder = "products") => {
  try {
    const ext = path.extname(file.originalname);
    const file64 = parser.format(ext, file.buffer);

    const result = await cloudinary.uploader.upload(file64.content, {
      folder: `mystore/${folder}`,
      resource_type: "auto",
      transformation: [
        { width: 800, height: 800, crop: "limit" },
        { quality: "auto" },
      ],
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    throw new Error("Image upload failed");
  }
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary delete failed:", error.message);
  }
};