import { z } from "zod";

/**
 * O contabilista só escolhe os ficheiros. O tipo sai da estrutura das pastas (ou fica por identificar)
 * e o período é sugerido a partir das datas dos documentos depois da leitura.
 */
export const newBatchSchema = z.object({
  kind: z.enum(["compras", "vendas", "misto", "por_identificar"]),
  documentCount: z.number().int().min(1, "Adicione pelo menos um documento em PDF, JPG, JPEG ou PNG"),
});

export type NewBatchInput = z.infer<typeof newBatchSchema>;
