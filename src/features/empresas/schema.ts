import { z } from "zod";
import { isValidNif } from "@/lib/rules/validation";

export const empresaSchema = z.object({
  name: z.string().trim().min(3, "Indique a firma ou denominação social."),
  nif: z
    .string()
    .trim()
    .transform((v) => v.replace(/\s/g, ""))
    .refine(isValidNif, "NIF inválido: 10 algarismos (pessoa colectiva)."),
  activity: z.string().trim().min(3, "Indique o ramo de actividade."),
  purpose: z.string().trim().min(10, "Descreva o objecto social."),
  ivaRegime: z.enum(["geral", "transitorio", "nao_sujeicao"]),
  iiRegime: z.enum(["geral", "simplificado"]),
  address: z.string().trim().min(5, "Indique o endereço."),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Indique a data de início de actividade."),
});

export type EmpresaInput = z.infer<typeof empresaSchema>;
