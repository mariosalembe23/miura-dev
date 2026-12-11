import { z } from "zod";
import { empresaSchema } from "@/features/empresas/schema";
import { MIN_PASSWORD } from "./password-strength";

export const accountSchema = z.object({
  name: z.string().trim().min(3, "Indique o seu nome completo."),
  email: z.string().trim().pipe(z.email("Indique um email válido.")),
  password: z.string().min(MIN_PASSWORD, `Use pelo menos ${MIN_PASSWORD} caracteres.`),
});

export const WORK_MODES = ["independente", "gabinete", "empresa"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const workSchema = z
  .object({
    mode: z.enum(WORK_MODES, { message: "Escolha uma opção." }),
    office: z.string().trim(),
    companies: z.enum(["1", "2-10", "10+"], { message: "Indique quantas empresas acompanha." }),
  })
  .refine((v) => v.mode !== "gabinete" || v.office.length >= 3, {
    path: ["office"],
    message: "Indique o nome do gabinete.",
    // Corre mesmo com outros campos por preencher, para mostrar todos os erros de uma vez.
    when: () => true,
  });

/** A empresa divide-se por dois passos, com as mesmas regras do cadastro de empresas. */
export const companySchema = empresaSchema.pick({ name: true, nif: true, startDate: true, activity: true, purpose: true });
export const fiscalSchema = z.object({
  ivaRegime: z.enum(["geral", "transitorio", "nao_sujeicao"], { message: "Escolha o regime do IVA." }),
  iiRegime: z.enum(["geral", "simplificado"], { message: "Escolha o regime do Imposto Industrial." }),
  address: empresaSchema.shape.address,
});

/** Primeira mensagem de erro de cada campo; objecto vazio quando está tudo certo. */
export function fieldErrors(schema: z.ZodType, value: unknown): Record<string, string> {
  const parsed = schema.safeParse(value);
  const out: Record<string, string> = {};
  if (!parsed.success) for (const issue of parsed.error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}
