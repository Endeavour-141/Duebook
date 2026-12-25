import { z } from "zod";

const itemSchema = z.object({
  description: z.string().trim().min(1, "Description is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
  unitPrice: z.number().int().min(0, "Price cannot be negative"),
});

export const invoiceSchema = z.object({
  clientId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid client ID"),
  number: z.string().trim().min(1, "Invoice number is required"),
  items: z.array(itemSchema).min(1, "Add at least one item"),
  dueDate: z.iso.date("Use a date like 2027-01-10"),
});