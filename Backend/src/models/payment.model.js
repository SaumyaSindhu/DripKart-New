import mongoose from "mongoose";
import priceSchema from "./price.schema.js";


const paymentSchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ["pending", "paid", "failed"],
    default: "pending",
  },
  price: {
    type: priceSchema,
    required: true,
  },
  razorpay: {
    orderId: String,
    paymentId: String,
    signature: String,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  source: {
    type: String,
    enum: ["cart", "buy-now"],
    default: "cart",
  },
  orderItems: [
    {
      title: String,
      productId: mongoose.Schema.Types.ObjectId,
      variantId: mongoose.Schema.Types.ObjectId,
      quantity: Number,
      images: [{ url: String }],
      description: String,
      price: priceSchema,
      attributes: { type: Map, of: String }, // snapshot of the chosen variant, e.g. { Size: "M", Color: "Black" }
    },
  ],
}, { timestamps: true });

paymentSchema.index({ "razorpay.orderId": 1 }); // index on razorpay.orderId field for faster lookups
const paymentModel = mongoose.model("payment", paymentSchema)

export default paymentModel;