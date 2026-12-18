/**
 * Configuração padrão do plano de contas e diários, baseada no PGC angolano (Decreto n.º 82/01).
 * EXEMPLO para a demonstração: os códigos das subcontas (sobretudo 75.2.x) devem ser
 * confirmados contra o plano da empresa no Primavera antes do piloto.
 */
import type { Account, Journal } from "./types";

const a = (code: string, name: string, nature: Account["nature"], movement = true): Account => ({ code, name, nature, movement });

export const PGC_DEFAULT: Account[] = [
  a("1", "Meios fixos e investimentos", "devedora", false),
  a("11", "Imobilizações corpóreas", "devedora", false),
  a("11.2", "Edifícios e outras construções", "devedora"),
  a("11.3", "Equipamento básico", "devedora"),
  a("11.4", "Equipamento de carga e transporte", "devedora"),
  a("11.5", "Equipamento administrativo", "devedora"),
  a("11.9", "Outras imobilizações corpóreas", "devedora"),
  a("18", "Amortizações acumuladas", "credora", false),
  a("18.1", "Amortizações acumuladas — imobilizações corpóreas", "credora"),

  a("2", "Existências", "devedora", false),
  a("21", "Compras", "devedora", false),
  a("21.2", "Compras — mercadorias", "devedora"),
  a("26", "Mercadorias", "devedora"),

  a("3", "Terceiros", "mista", false),
  a("31", "Clientes", "devedora", false),
  a("31.1", "Clientes correntes", "devedora", false),
  a("31.1.2", "Clientes correntes — não grupo", "devedora", false),
  a("31.1.2.1", "Clientes correntes — não grupo — nacionais", "devedora"),
  a("32", "Fornecedores", "credora", false),
  a("32.1", "Fornecedores correntes", "credora", false),
  a("32.1.2", "Fornecedores correntes — não grupo", "credora", false),
  a("32.1.2.1", "Fornecedores correntes — não grupo — nacionais", "credora"),
  a("34", "Estado", "mista", false),
  a("34.5", "Imposto sobre o valor acrescentado (IVA)", "mista", false),
  a("34.5.1", "IVA suportado", "devedora", false),
  a("34.5.1.1", "IVA suportado — existências", "devedora"),
  a("34.5.1.2", "IVA suportado — meios fixos", "devedora"),
  a("34.5.1.3", "IVA suportado — outros bens e serviços", "devedora"),
  a("34.5.2", "IVA dedutível", "devedora"),
  a("34.5.3", "IVA liquidado", "credora", false),
  a("34.5.3.1", "IVA liquidado — operações gerais", "credora"),
  a("37", "Outros valores a receber e a pagar", "mista", false),
  a("37.1", "Fornecedores de imobilizado", "credora"),

  a("4", "Meios monetários", "devedora", false),
  a("43", "Depósitos à ordem", "devedora", false),
  a("43.1", "Depósitos à ordem — moeda nacional", "devedora"),
  a("45", "Caixa", "devedora", false),
  a("45.1", "Caixa — fundo fixo", "devedora"),

  a("5", "Capital e reservas", "credora", false),
  a("51", "Capital", "credora"),
  a("55", "Reservas legais", "credora"),

  a("6", "Proveitos e ganhos por natureza", "credora", false),
  a("61", "Vendas", "credora", false),
  a("61.3", "Vendas — mercadorias", "credora"),
  a("62", "Prestações de serviços", "credora", false),
  a("62.1", "Prestações de serviços — serviço principal", "credora"),

  a("7", "Custos e perdas por natureza", "devedora", false),
  a("71", "Custo das existências vendidas", "devedora"),
  a("72", "Custos com o pessoal", "devedora"),
  a("73", "Amortizações do exercício", "devedora", false),
  a("73.2", "Amortizações — imobilizações corpóreas", "devedora"),
  a("75", "Outros custos e perdas operacionais", "devedora", false),
  a("75.2", "Fornecimentos e serviços de terceiros", "devedora", false),
  a("75.2.11", "Água", "devedora"),
  a("75.2.12", "Electricidade", "devedora"),
  a("75.2.13", "Combustíveis e outros fluidos", "devedora"),
  a("75.2.17", "Material de escritório", "devedora"),
  a("75.2.19", "Comunicação", "devedora"),
  a("75.2.20", "Rendas e alugueres", "devedora"),
  a("75.2.24", "Conservação e reparação", "devedora"),
  a("75.2.26", "Limpeza, higiene e conforto", "devedora"),
  a("75.2.30", "Publicidade e propaganda", "devedora"),
  a("75.2.33", "Deslocações e estadas", "devedora"),
  a("75.2.39", "Outros fornecimentos e serviços", "devedora"),

  a("8", "Resultados", "mista", false),
  a("81", "Resultados transitados", "mista"),
  a("88", "Resultado líquido do exercício", "mista"),
];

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

/** Profundidade na árvore: "7" → 0, "75" → 1, "75.2" → 2, "75.2.17" → 3. */
export function accountDepth(code: string): number {
  const dots = code.split(".").length - 1;
  return dots > 0 ? 1 + dots : code.length - 1;
}

/** Ordem do plano: classe, depois cada nível numericamente ("75.2.9" antes de "75.2.17"). */
export function compareAccounts(a: string, b: string): number {
  const sa = a.split(".");
  const sb = b.split(".");
  if (sa[0] !== sb[0]) return sa[0] < sb[0] ? -1 : 1;
  for (let i = 1; i < Math.max(sa.length, sb.length); i++) {
    if (sa[i] === undefined) return -1;
    if (sb[i] === undefined) return 1;
    const d = Number(sa[i]) - Number(sb[i]);
    if (d) return d;
  }
  return 0;
}

/** Conta-mãe: "75.2.17" → "75.2"; "75" → "7"; "7" → null. */
export function parentCode(code: string): string | null {
  if (code.includes(".")) return code.slice(0, code.lastIndexOf("."));
  if (code.length > 1) return code.slice(0, -1);
  return null;
}
