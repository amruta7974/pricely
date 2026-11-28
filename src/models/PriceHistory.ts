
import { Schema, model, models } from "mongoose";

const priceHistorySchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    checkedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const PriceHistory =
  models.PriceHistory || model("PriceHistory", priceHistorySchema);

export default PriceHistory;
