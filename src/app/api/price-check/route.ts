
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { scrapeProduct } from "@/lib/firecrawl";
import { sendPriceDropAlert } from "@/actions/email";
import Product from "@/models/Product";
import PriceHistory from "@/models/PriceHistory";
import PriceDropNotification from "@/models/PriceDropNotification";

export const runtime = "nodejs";

const MAX_EMAIL_ATTEMPTS = 3;
const NOTIFICATION_LOCK_TIMEOUT = 10 * 60 * 1000;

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
          oldPrice !== newPrice || product.currency !== newCurrency;

        if (!priceChanged) {
          unchanged++;
          continue;
        }

        const session = await mongoose.startSession();

        try {
          await session.withTransaction(async () => {
            const [priceHistory] = await PriceHistory.create(
              [
                {
                  productId: product._id,
                  price: newPrice,
                  currency: newCurrency,
                },
              ],
              { session }
            );

            if (newPrice < oldPrice) {
              await PriceDropNotification.create(
                [
                  {
                    productId: product._id,
                    priceHistoryId: priceHistory._id,
                    userId: product.userId,
                    oldPrice,
                    newPrice,
                    currency: newCurrency,
                    status: "pending",
                  },
                ],
                { session }
              );
            }

            const productUpdate = await Product.updateOne(
              {
                _id: product._id,
                currentPrice: oldPrice,
              },
              {
                $set: {
                  currentPrice: newPrice,
                  currency: newCurrency,
                },
              },
              { session }
            );

            if (productUpdate.matchedCount !== 1) {
              throw new Error(
                "Product price changed during processing."
              );
            }
          });
        } finally {
          await session.endSession();
        }

        updated++;
      } catch (error) {
        failed++;

        console.error("Price check failed:", {
          errorType:
            error instanceof Error ? error.name : "UnknownError",
        });
      }
    }

    let notificationsProcessed = 0;

    const notificationRunStartedAt = new Date();
    const staleLockBefore = new Date(
      notificationRunStartedAt.getTime() - NOTIFICATION_LOCK_TIMEOUT
    );

    while (true) {
      const notification = await PriceDropNotification.findOneAndUpdate(
        {
          status: { $in: ["pending", "failed"] },
          attempts: { $lt: MAX_EMAIL_ATTEMPTS },
          $and: [
            {
              $or: [
                { lockedAt: null },
                { lockedAt: { $exists: false } },
                { lockedAt: { $lt: staleLockBefore } },
              ],
            },
            {
              $or: [
                { lastAttemptAt: null },
                { lastAttemptAt: { $exists: false } },
                { lastAttemptAt: { $lt: notificationRunStartedAt } },
              ],
            },
          ],
        },
        {
          $set: { lockedAt: new Date() },
        },
        {
          new: true,
          sort: { createdAt: 1 },
        }
      );

      if (!notification) {
        break;
      }

      notificationsProcessed++;

      try {
        const product = await Product.findById(notification.productId);

        if (!product) {
          notification.status = "failed";
          notification.attempts += 1;
          notification.lastAttemptAt = new Date();
          notification.lastError = "Tracked product no longer exists.";
          notification.lockedAt = null;
          emailFailed++;

          await notification.save();
          continue;
        }

        const emailResult = await sendPriceDropAlert({
          email: notification.userId,
          productTitle: product.title,
          productUrl: product.url,
          oldPrice: notification.oldPrice,
          newPrice: notification.newPrice,
          currency: notification.currency,
        });

        notification.attempts += 1;
        notification.lastAttemptAt = new Date();
        notification.lockedAt = null;

        if (emailResult.success) {
          notification.status = "sent";
          notification.emailId = emailResult.emailId || "";
          notification.sentAt = new Date();
          notification.lastError = "";
          emailsSent++;
        } else {
          notification.status = "failed";
          notification.lastError = "Email delivery failed.";
          emailFailed++;
        }
      } catch (error) {
        emailFailed++;

        console.error("Notification processing failed:", {
          errorType:
            error instanceof Error ? error.name : "UnknownError",
        });

        notification.status = "failed";
        notification.attempts += 1;
        notification.lastAttemptAt = new Date();
        notification.lockedAt = null;
        notification.lastError =
          "Notification processing failed.";
      }

      await notification.save();
    }

    const hasFailures = failed > 0 || emailFailed > 0;

    return NextResponse.json(
      {
        success: !hasFailures,
        message: hasFailures
          ? "Price checking completed with some failures."
          : "Price checking completed successfully.",
        checked: products.length,
        updated,
        unchanged,
        failed,
        emailsSent,
        emailFailed,
        notificationsProcessed,
      },
      {
        status: hasFailures ? 500 : 200,
      }
    );
  } catch (error) {
    console.error("Price checker API error:", {
      errorType:
        error instanceof Error ? error.name : "UnknownError",
    });

    return NextResponse.json(
      {
        success: false,
        error: "Failed to complete price checking.",
      },
      { status: 500 }
    );
  }
}
