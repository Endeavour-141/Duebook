import { Router } from "express";
import { invoiceModel } from "../models/invoice.js";
import { clientModel } from "../models/clients.js";
import { invoiceSchema } from "../validation/invoice.js";
import { z } from "zod";
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

const router = Router();

router.post("/", async (req, res) => {
  const result = invoiceSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: result.error.issues[0]?.message });
    return;
  }

  // the extra check: is this client mine?
  const client = await clientModel.findOne({ _id: result.data.clientId, userId: res.locals.userId });
  if (!client) {
    res.status(404).json({ error: "Client not found" });
    return;
  }

  // each of my invoices needs its own number
  const duplicate = await invoiceModel.exists({ userId: res.locals.userId, number: result.data.number });
  if (duplicate) {
    res.status(409).json({ error: "You already have an invoice with this number" });
    return;
  }

  const invoice = await invoiceModel.create({ ...result.data, userId: res.locals.userId });
  res.status(201).json(invoice);
});

router.get("/", async (req, res) => {
  const invoices = await invoiceModel
  .find({ userId: res.locals.userId })
  .populate("clientId", "name email")
  .sort({ createdAt: -1 }) // Sort by createdAt in descending order
  .lean(); // Use lean() for better performance if you don't need Mongoose documents
  
  const withTotal = invoices.map((invoice) => ({
    ...invoice,
    total: invoice.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
  }));
  res.json(withTotal);
})

const statusSchema = z.object({
    status: z.enum(["draft", "sent", "paid"], "Status must be draft, sent or paid")
})
router.patch("/:id/status", async (req, res) => {
    if(!mongoose.isValidObjectId(req.params.id)){
        res.status(400).json({error: "No Valid Invoice ID"})
        return
    }
    const result = statusSchema.safeParse(req.body)
    if(!result.success){
        res.status(400).json({error: result.error.issues[0].message})
        return
    }
    const invoice = await invoiceModel.findOneAndUpdate({_id : req.params.id, userId: res.locals.userId},
        {status:result.data.status},
        {returnDocument: "after"}
    )
    if (!invoice) {
        res.status(404).json({ error: "Invoice not found" });
        return;
    }

  res.json(invoice);
})

// make (or reuse) the public link for one of my invoices
router.post("/:id/share", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ error: "No Valid Invoice ID" });
    return;
  }

  const invoice = await invoiceModel.findOne({ _id: req.params.id, userId: res.locals.userId });
  if (!invoice) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }
  if (invoice.status === "draft") {
    res.status(400).json({ error: "Mark the invoice as sent before sharing it" });
    return;
  }

  if (!invoice.shareToken) {
    invoice.shareToken = randomBytes(24).toString("hex");
    await invoice.save();
  }
  res.json({ token: invoice.shareToken });
});

export default router;