import { z } from "zod";

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
  message: "Informe uma data no formato YYYY-MM-DD."
});

export const serviceTypeOptions = [
  "dumpster_rental",
  "material_removal",
  "cleaning"
];

export const createServiceSchema = z
  .object({
    customerName: z.string().min(3),
    document: z.string().min(11).max(18).refine(
      (value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length === 11 || digits.length === 14;
      },
      { message: "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos)." }
    ),
    phone: z.string().min(8),
    address: z.string().min(5),
    referencePoint: z.string().optional().default(""),
    serviceType: z.enum(serviceTypeOptions),
    dumpstersCount: z.coerce.number().int().min(0),
    deliveryDate: dateString,
    pickupDate: dateString,
    price: z.coerce.number().min(0),
    notes: z.string().optional().default("")
  })
  .refine((data) => data.pickupDate >= data.deliveryDate, {
    message: "A data de retirada deve ser igual ou posterior à entrega.",
    path: ["pickupDate"]
  });

export const serviceDateQuerySchema = z.object({
  date: dateString
});

export const serviceListQuerySchema = z.object({
  startDate: dateString.optional(),
  endDate: dateString.optional()
});

export const settleServiceOrderSchema = z.object({
  confirmedBy: z.string().min(3).optional().default("Proprietario")
});
