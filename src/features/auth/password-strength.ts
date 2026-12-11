export type Strength = { value: number; level: "vazia" | "fraca" | "média" | "forte" };

/** Mínimo aceite no registo. */
export const MIN_PASSWORD = 10;

/** Estimativa simples da força (0–100). Abaixo do mínimo, repetições e sequências ("1234567890") são sempre fracas. */
export function passwordStrength(password: string): Strength {
  const length = password.length;
  if (length === 0) return { value: 0, level: "vazia" };

  let predictable = 0;
  for (let i = 1; i < length; i++) if (Math.abs(password.charCodeAt(i) - password.charCodeAt(i - 1)) <= 1) predictable++;
  const weak = Math.min(length / MIN_PASSWORD, 1) * 35;
  if (length < MIN_PASSWORD || predictable > length / 2 || new Set(password).size < 5) return { value: Math.round(weak), level: "fraca" };

  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter((r) => r.test(password)).length;
  const value = Math.min(100, 50 + (length - MIN_PASSWORD) * 5 + (kinds - 1) * 12);
  return { value, level: value >= 80 ? "forte" : "média" };
}
