import { z } from "zod";

/** Pedido de exportação .xlsx (validado no servidor). */
export const columnSchema = z.object({
  header: z.string().max(80),
  key: z.string().max(40),
  width: z.number().min(4).max(80).optional(),
  kind: z.enum(["text", "money", "date", "int"]).optional(),
});

const cell = z.union([z.string().max(2000), z.number(), z.null()]);

export const sheetSchema = z.object({
  name: z.string().min(1).max(31),
  title: z.string().max(200),
  meta: z.array(z.tuple([z.string().max(60), z.string().max(300)])).max(20),
  columns: z.array(columnSchema).min(1).max(40),
  rows: z.array(z.record(z.string(), cell)).max(20000),
  totals: z.record(z.string(), cell).optional(),
});

export const exportSchema = z.object({
  fileName: z.string().regex(/^[\w.-]+\.xlsx$/, "Nome de ficheiro inválido"),
  sheets: z.array(sheetSchema).min(1).max(5),
});

export type ExportColumn = z.infer<typeof columnSchema>;
export type ExportSheet = z.infer<typeof sheetSchema>;
export type ExportRequest = z.infer<typeof exportSchema>;
