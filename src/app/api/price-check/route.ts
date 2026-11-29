
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { scrapeProduct } from "@/lib/firecrawl";
import { sendPriceDropAlert } from "@/actions/email";
import Product from "@/models/Product";
import PriceHistory from "@/models/PriceHistory";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const secret = process.env.CRON_SECRET;

    if (!secret) {
      return NextResponse.json(
        { success: false, error: "CRON_SECRET is not configured." },
        { status: 500 }
      );
    }

    const authorization = request.headers.get("authorization");

    if (authorization !== `Bearer ${secret}`) {
      return NextResponse.json(
        { success: false, error: "Unauthorized." },
        { status: 401 }
      );
    }

    await connectDB();

    const products = await Product.find({});

    if (products.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No products found to check.",
        checked: 0,
        updated: 0,
        unchanged: 0,
        failed: 0,
        emailsSent: 0,
        emailFailed: 0,
      });
    }

    let updated = 0;
    let unchanged = 0;
    let failed = 0;
    let emailsSent = 0;
    let emailFailed = 0;

    for (const product of products) {
      try {
        const scrapedProduct = await scrapeProduct(product.url);

        if (
          !Number.isFinite(scrapedProduct.currentPrice) ||
          scrapedProduct.currentPrice <= 0
        ) {
          throw new Error("Invalid price extracted.");
        }

        const oldPrice = Number(product.currentPrice);
        const newPrice = scrapedProduct.currentPrice;
        const newCurrency =
          scrapedProduct.currency || product.currency || "INR";

        const priceChanged =
          oldPrice !== newPrice ||
          product.currency !== newCurrency;

        if (!priceChanged) {
          unchanged++;
          continue;
        }

        await PriceHistory.create({
          productId: product._id,
          price: newPrice,
          currency: newCurrency,
        });

        product.currentPrice = newPrice;
        product.currency = newCurrency;

        await product.save();

        updated++;

        if (newPrice < oldPrice) {
          const emailResult = await sendPriceDropAlert({
            email: product.userId,
            productTitle: product.title,
            productUrl: product.url,
            oldPrice,
            newPrice,
            currency: newCurrency,
          });

          if (emailResult.success) {
            emailsSent++;
          } else {
            emailFailed++;
            console.error(
              `Email notification failed for product ${product._id}:`,
              emailResult.error
            );
          }
        }
      } catch (error) {
        failed++;
        console.error(
          `Price check failed for product ${product._id}:`,
          error
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: "Price checking completed.",
      checked: products.length,
      updated,
      unchanged,
      failed,
      emailsSent,
      emailFailed,
    });
  } catch (error) {
    console.error("Price checker API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to complete price checking.",
      },
      { status: 500 }
    );
  }
}
