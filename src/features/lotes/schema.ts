import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Indique uma data válida");

export const newBatchSchema = z
  .object({
    kind: z.enum(["compras", "vendas", "misto"], { message: "Seleccione o tipo de documentos" }),
    periodStart: isoDate,
    periodEnd: isoDate,
    documentCount: z.number().int().min(1, "Seleccione uma pasta com pelo menos um documento válido"),
    balanceteName: z.string().min(1, "Anexe o balancete mais recente"),
    notes: z.string().max(500, "Máximo de 500 caracteres").optional(),
  })
  .refine((v) => v.periodEnd >= v.periodStart, {
    path: ["periodEnd"],
    message: "O fim do período deve ser igual ou posterior ao início",
  });

export type NewBatchInput = z.infer<typeof newBatchSchema>;
