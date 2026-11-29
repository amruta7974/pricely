
"use server";

import mongoose, { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import PriceHistory from "@/models/PriceHistory";
import PriceDropNotification from "@/models/PriceDropNotification";

export async function deleteProduct(productId: string) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return { success: false, error: "Unauthorized." };
    }

    const userEmail = session.user.email;

    if (
      typeof productId !== "string" ||
      !isValidObjectId(productId)
    ) {
      return { success: false, error: "Invalid product ID." };
    }

    await connectDB();

    const dbSession = await mongoose.startSession();
    let deleted = false;

    try {
      await dbSession.withTransaction(async () => {
        const product = await Product.findOneAndDelete(
          {
            _id: productId,
            userId: userEmail,
          },
          { session: dbSession }
        );

        if (!product) {
          return;
        }

        await PriceHistory.deleteMany(
          { productId: product._id },
          { session: dbSession }
        );

        await PriceDropNotification.deleteMany(
          { productId: product._id },
          { session: dbSession }
        );

        deleted = true;
      });
    } finally {
      await dbSession.endSession();
    }

    if (!deleted) {
      return { success: false, error: "Product not found." };
    }

    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("Delete product failed:", {
      errorType:
        error instanceof Error ? error.name : "UnknownError",
    });

    return {
      success: false,
      error: "Failed to remove product. Please try again.",
    };
  }
}
