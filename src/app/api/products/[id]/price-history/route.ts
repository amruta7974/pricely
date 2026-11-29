
import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import PriceHistory from "@/models/PriceHistory";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid product ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findOne({
      _id: id,
      userId: session.user.email,
    }).lean();

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found." },
        { status: 404 }
      );
    }

    const history = await PriceHistory.find({
      productId: product._id,
    })
      .sort({ checkedAt: 1 })
      .select("price currency checkedAt -_id")
      .lean();

    const prices = [
      ...history.map((record) => record.price),
      product.currentPrice,
    ];

    const lowestPrice = Math.min(...prices);
    const highestPrice = Math.max(...prices);

    return NextResponse.json({
      success: true,
      product: {
        id: product._id.toString(),
        title: product.title,
        image: product.image,
        currentPrice: product.currentPrice,
        currency: product.currency,
      },
      stats: {
        lowestPrice,
        highestPrice,
        totalRecords: history.length,
      },
      history: history.map((record) => ({
        price: record.price,
        currency: record.currency,
        checkedAt: record.checkedAt,
      })),
    });
  } catch (error) {
    console.error("Price history API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to retrieve price history.",
      },
      { status: 500 }
    );
  }
}
