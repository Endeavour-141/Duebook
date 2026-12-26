import { Schema, model } from "mongoose";

const itemSchema = new Schema(
  {
    description: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const invoiceSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    clientId: { type: Schema.Types.ObjectId, ref: "Client", required: true },
    number: { type: String, required: true },
    items: { type: [itemSchema], required: true },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ["draft", "sent", "paid"], default: "draft" },
    shareToken: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

export const invoiceModel = model("Invoice", invoiceSchema);