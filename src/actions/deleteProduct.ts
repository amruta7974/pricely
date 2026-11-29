
"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import PriceHistory from "@/models/PriceHistory";

export async function deleteProduct(productId: string) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return { success: false, error: "Unauthorized." };
    }

    if (!isValidObjectId(productId)) {
      return { success: false, error: "Invalid product ID." };
    }

    await connectDB();

    const product = await Product.findOne({
      _id: productId,
      userId: session.user.email,
    });

    if (!product) {
      return { success: false, error: "Product not found." };
    }

    await PriceHistory.deleteMany({ productId: product._id });
    await Product.deleteOne({ _id: product._id });

    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("Delete product error:", error);

    return {
      success: false,
      error: "Failed to remove product. Please try again.",
    };
  }
}
