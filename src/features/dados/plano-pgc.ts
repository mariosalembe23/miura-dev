/**
 * Configuração padrão do plano de contas e diários.
 * O plano é o da empresa no Primavera (PGC angolano, Decreto n.º 82/01), com os códigos sem pontos
 * como no Primavera: 75217 = 75.2.17 Material de escritório.
 */
import type { AccountNature } from "@/lib/rules/balancete";
import type { Account, Journal } from "./types";
import { PLANO_PRIMAVERA } from "./plano-primavera";

/** Classes do PGC (não existem como contas no Primavera; servem para agrupar). */
export const PGC_CLASSES: Record<string, string> = {
  "1": "Meios fixos e investimentos",
  "2": "Existências",
  "3": "Terceiros",
  "4": "Meios monetários",
  "5": "Capital e reservas",
  "6": "Proveitos e ganhos por natureza",
  "7": "Custos e perdas por natureza",
  "8": "Resultados",
};

/**
 * Natureza do saldo. O Primavera não a exporta: é deduzida da conta de razão (2 algarismos) segundo o PGC.
 * Quando o saldo pode ser devedor ou credor fica "mista" e a verificação da natureza não se aplica.
 * Confirmar com o contabilista.
 */
const CREDORAS = new Set(["18", "19", "29", "32", "33", "38", "39", "49", "51", "53", "54", "55", "56", "57", "58", "59"]);
const MISTAS = new Set(["34", "35", "36", "37", "46", "47", "48", "64"]);
export function natureOf(code: string): AccountNature {
  const razao = code.slice(0, 2);
  if (CREDORAS.has(razao)) return "credora";
  if (MISTAS.has(razao)) return "mista";
  const cls = code[0];
  if (cls === "6") return "credora";
  if (cls === "8") return "mista";
  return "devedora";
}

const codes = new Set(PLANO_PRIMAVERA.map(([c]) => c));
const hasChildren = (code: string) => PLANO_PRIMAVERA.some(([c]) => c !== code && c.startsWith(code));

/**
 * Contas de movimento: as de tipo M e as integradoras que ficaram sem subcontas depois de limpar
 * o plano (ex.: 32121 Fornecedores nacionais, cujas subcontas por fornecedor foram eliminadas).
 */
export const PGC_DEFAULT: Account[] = PLANO_PRIMAVERA.map(([code, name, type]) => ({
  code,
  name,
  nature: natureOf(code),
  movement: type === "M" || (type !== "R" && !hasChildren(code)),
}));

/** Conta-mãe: o maior prefixo que existe no plano ("75211" → "752"); `null` nas contas de razão. */
export function parentCode(code: string, plan: { code: string }[] | Set<string> = codes): string | null {
  const set = plan instanceof Set ? plan : new Set(plan.map((a) => a.code));
  for (let n = code.length - 1; n >= 2; n--) if (set.has(code.slice(0, n))) return code.slice(0, n);
  return null;
}

/** Profundidade na árvore: razão (2 algarismos) → 0, cada conta-mãe acima soma 1. */
export function accountDepth(code: string, plan: { code: string }[] | Set<string> = codes): number {
  const set = plan instanceof Set ? plan : new Set(plan.map((a) => a.code));
  let depth = 0;
  for (let p = parentCode(code, set); p; p = parentCode(p, set)) depth++;
  return depth;
}

/** Ordem do Primavera: pelo código, algarismo a algarismo ("752" < "75211" < "752131" < "75214"). */
export function compareAccounts(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Diários e tipos de documento do Primavera (Professional V10, AKZ), a partir da captura enviada
 * no documento de alterações v1.4. MN = mercado nacional, ME = mercado estrangeiro.
 * Os documentos dos diários 41 em diante não eram visíveis na captura: ficam vazios até o
 * contabilista os acrescentar (nada é inventado). Confirmar sempre contra o Primavera da empresa.
 */
export const JOURNALS_DEFAULT: Journal[] = [
  { code: "10", name: "Abertura", note: "Subscrição de capital", documents: [{ code: "101", name: "Abertura" }] },
  { code: "21", name: "Caixa AKZ", note: "Operações em numerário em Kwanza", documents: [{ code: "211", name: "Caixa AKZ - Pagamentos" }, { code: "212", name: "Caixa AKZ - Recebimentos" }] },
  { code: "22", name: "Caixa USD", note: "Operações em numerário em dólar ou divisa", documents: [{ code: "221", name: "Caixa USD - Pagamentos" }, { code: "222", name: "Caixa USD - Recebimentos" }] },
  { code: "31", name: "Bancos - Depósitos", note: "Operações bancárias relacionadas com depósitos bancários", documents: [{ code: "311", name: "Bancos - Depósitos" }] },
  {
    code: "32",
    name: "Bancos - Pagamentos",
    note: "Operações bancárias relacionadas com pagamentos via banco",
    documents: [
      { code: "321", name: "Bancos - Cheques" },
      { code: "322", name: "Bancos - Pag. Automáticos" },
      { code: "323", name: "Bancos - Pag. Pessoal" },
    ],
  },
  { code: "33", name: "Bancos - Outros Mov.", note: "Operações bancárias cujos documentos não são emitidos pelo banco", documents: [{ code: "331", name: "Outros Docs. Bancários" }] },
  { code: "41", name: "Compras - MN", note: "Compra de mercadoria a prazo no mercado nacional", documents: [] },
  { code: "43", name: "Compras - ME", note: "Compra de mercadoria a prazo no mercado estrangeiro (importação)", documents: [] },
  { code: "49", name: "Compras - Imobilizado", note: "Compra de imobilizado a prazo", documents: [] },
  { code: "51", name: "Vendas - Crédito - MN", note: "Venda de mercadoria a prazo no mercado nacional", documents: [] },
  { code: "53", name: "Vendas - Crédito - ME", note: "Venda de mercadoria a prazo no mercado estrangeiro (exportação)", documents: [] },
  { code: "54", name: "Vendas - Imobilizado - MN", note: "Venda de imobilizado a prazo", documents: [] },
  { code: "56", name: "Vendas - Dinheiro - MN", note: "", documents: [] },
  { code: "58", name: "Vendas - Dinheiro - ME", note: "", documents: [] },
  { code: "59", name: "Vendas - Acertos", note: "", documents: [] },
  { code: "61", name: "Salário", note: "Processamento de salário", documents: [] },
  { code: "62", name: "Apuramento do IVA", note: "Apuramento mensal do IVA", documents: [] },
];

export function journalName(journals: Journal[], code: string): string {
  return journals.find((j) => j.code === code)?.name ?? "";
}

/**
 * Código do tipo de documento a usar no lançamento: o escolhido, ou o único do diário.
 * `null` quando o diário tem vários (ou nenhum) e ninguém escolheu: fica em falta.
 */
export function effectiveJournalDoc(journals: Journal[], journal: string, chosen: string | null): string | null {
  const docs = journals.find((j) => j.code === journal)?.documents ?? [];
  if (chosen && docs.some((d) => d.code === chosen)) return chosen;
  const active = docs.filter((d) => !d.inactive);
  return active.length === 1 ? active[0].code : null;
}
