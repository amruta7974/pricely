
import mongoose, { Schema, model, models } from "mongoose";

const productSchema = new Schema(
  {
    userId: { type: String, required: true },
    url: { type: String, required: true },
    title: { type: String, required: true },
    image: { type: String, default: "" },
    currentPrice: { type: Number, required: true },
    currency: { type: String, default: "INR" },
  },
  { timestamps: true }
);

productSchema.index(
  { userId: 1, url: 1 },
  { unique: true }
);

const Product = models.Product || model("Product", productSchema);

export default Product;
