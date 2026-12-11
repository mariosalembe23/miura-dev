import { z } from "zod";

/** Telemóvel angolano: 9 algarismos a começar por 9, com ou sem +244 e espaços. Devolve só os 9 algarismos. */
export const phoneSchema = z
  .string()
  .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+|00)244/, ""))
  .pipe(z.string().regex(/^9\d{8}$/, "Indique um número com 9 algarismos, a começar por 9."));

/** Máscara do telemóvel enquanto se escreve: só algarismos, no máximo 9, em grupos de 3. Tira o indicativo de números colados. */
export function maskPhone(input: string): string {
  let digits = input.replace(/\D/g, "").replace(/^00/, "");
  if (digits.startsWith("244") && (digits.length > 9 || /^\s*(\+|00)/.test(input))) digits = digits.slice(3);
  return digits.slice(0, 9).replace(/(\d{3})(?=\d)/g, "$1 ");
}
