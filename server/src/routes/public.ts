import { Router } from "express";
import { invoiceModel } from "../models/invoice.js";
import "../models/user.js";
import "../models/clients.js";

const router = Router();

// no login needed: the long random token in the link is the key
router.get("/invoices/:token", async (req, res) => {
  const invoice = await invoiceModel
    .findOne({ shareToken: req.params.token, status: { $ne: "draft" } })
    .populate<{ userId: { name: string } | null }>("userId", "name")
    .populate<{ clientId: { name: string; email: string } | null }>("clientId", "name email")
    .lean();

  if (!invoice) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }

  // send only what the client should see
  res.json({
    number: invoice.number,
    dueDate: invoice.dueDate,
    status: invoice.status,
    items: invoice.items,
    total: invoice.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    from: invoice.userId?.name ?? "",
    client: invoice.clientId ? { name: invoice.clientId.name, email: invoice.clientId.email } : null,
  });
});

export default router;
