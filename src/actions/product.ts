
"use server";

import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { scrapeProduct } from "@/lib/firecrawl";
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

    if (!url || typeof url !== "string") {
      return {
        success: false,
        error: "Please provide a product URL.",
      };
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(url);
    } catch {
      return {
        success: false,
        error: "Please enter a valid URL.",
      };
    }

    if (
      !["http:", "https:"].includes(parsedUrl.protocol) ||
      !parsedUrl.hostname.includes(".")
    ) {
      return {
        success: false,
        error: "Please enter a valid product website URL.",
      };
    }

    await connectDB();

    const existingProduct = await Product.findOne({
      userId: session.user.email,
      url,
    });

    if (existingProduct) {
      return {
        success: false,
        error: "You are already tracking this product.",
      };
    }

    const scrapedProduct = await scrapeProduct(url);

    const newProduct = await Product.create({
      userId: session.user.email,
      url,
      title: scrapedProduct.title,
      currentPrice: scrapedProduct.currentPrice,
      currency: scrapedProduct.currency || "INR",
      image: scrapedProduct.image || "",
    });

    await PriceHistory.create({
      productId: newProduct._id,
      price: scrapedProduct.currentPrice,
      currency: scrapedProduct.currency || "INR",
    });

    revalidatePath("/");

    return {
      success: true,
      message: "Product added successfully!",
      productId: newProduct._id.toString(),
    };
  } catch (error: unknown) {
    console.error("Add product error:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to add product.",
    };
  }
}
