
"use server";

import mongoose from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { scrapeProduct } from "@/lib/firecrawl";
import { validateProductUrl } from "@/lib/validate-product-url";
import { productAddRatelimit } from "@/lib/ratelimit";
import Product from "@/models/Product";
import PriceHistory from "@/models/PriceHistory";
import { revalidatePath } from "next/cache";

export async function addProduct(url: string) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return {
        success: false,
        error: "Please sign in to track products.",
      };
    }

    const userEmail = session.user.email;

    const { success: allowed } = await productAddRatelimit.limit(
      userEmail
    );

    if (!allowed) {
      return {
        success: false,
        error: "Too many requests. Please try again in 10 minutes.",
      };
    }

    if (typeof url !== "string" || !url.trim()) {
      return {
        success: false,
        error: "Please provide a product URL.",
      };
    }

    const productUrl = url.trim();
    const isValidUrl = await validateProductUrl(productUrl);

    if (!isValidUrl) {
      return {
        success: false,
        error: "Please enter a valid public product website URL.",
      };
    }

    await connectDB();

    const existingProduct = await Product.findOne({
      userId: userEmail,
      url: productUrl,
    });

    if (existingProduct) {
      return {
        success: false,
        error: "You are already tracking this product.",
      };
    }

    const scrapedProduct = await scrapeProduct(productUrl);
    const currency = scrapedProduct.currency || "INR";

    let productId = "";

    const dbSession = await mongoose.startSession();

    try {
      await dbSession.withTransaction(async () => {
        const [newProduct] = await Product.create(
          [
            {
              userId: userEmail,
              url: productUrl,
              title: scrapedProduct.title,
              currentPrice: scrapedProduct.currentPrice,
              currency,
              image: scrapedProduct.image || "",
            },
          ],
          { session: dbSession }
        );

        await PriceHistory.create(
          [
            {
              productId: newProduct._id,
              price: scrapedProduct.currentPrice,
              currency,
            },
          ],
          { session: dbSession }
        );

        productId = newProduct._id.toString();
      });
    } finally {
      await dbSession.endSession();
    }

    if (!productId) {
      throw new Error("Product creation transaction did not complete.");
    }

    revalidatePath("/");

    return {
      success: true,
      message: "Product added successfully!",
      productId,
    };
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return {
        success: false,
        error: "You are already tracking this product.",
      };
    }

    console.error("Add product failed:", {
      errorType: error instanceof Error ? error.name : "UnknownError",
    });

    return {
      success: false,
      error: "Unable to add this product. Please check the URL and try again.",
    };
  }
}
