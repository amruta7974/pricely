import { Schema, model, models } from "mongoose";

const priceDropNotificationSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    priceHistoryId: {
      type: Schema.Types.ObjectId,
      ref: "PriceHistory",
      required: true,
      unique: true,
    },
    userId: {
      type: String,
      required: true,
    },
    oldPrice: {
      type: Number,
      required: true,
    },
    newPrice: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
      default: "INR",
    },
    status: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
      required: true,
    },
    lockedAt: {
      type: Date,
      default: null,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    emailId: {
      type: String,
      default: "",
    },
    lastError: {
      type: String,
      default: "",
    },
    lastAttemptAt: {
      type: Date,
      default: null,
    },
    sentAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const PriceDropNotification =
  models.PriceDropNotification ||
  model("PriceDropNotification", priceDropNotificationSchema);

export default PriceDropNotification;
