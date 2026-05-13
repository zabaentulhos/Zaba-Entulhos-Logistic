import { z } from "zod";

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
  message: "Informe uma data no formato YYYY-MM-DD."
});

export const createExpenseSchema = z.object({
  description: z.string().min(3),
  amount: z.coerce.number().min(0),
  entryDate: dateString,
  category: z.enum(["fuel", "maintenance", "employees", "others"])
});

export const financeFilterSchema = z.object({
  startDate: dateString.optional(),
  endDate: dateString.optional()
});
