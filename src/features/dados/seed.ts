/**
 * Dados de demonstração (fictícios) até à ligação ao Supabase.
 * Nomes de empresas e NIF são inventados.
 */
import { formatCents, ivaFromBase } from "@/lib/rules/money";
import { compareAccounts } from "./plano-pgc";
import { EMPRESAS } from "@/features/empresas/data";
import type { Asset, BalanceteState, Doc, ExtractedField, FieldKey, HistoryEntry, RegimeChange } from "./types";

type Seed = {
  id: string;
  empresaId?: string;
  batchId: string;
  kind: "compras" | "vendas";
  file: string;
  page?: number;
  pages?: number;
  docType: string;
  number: string;
  name: string;
  nif: string | null;
  date: string; // dd/mm/aaaa como no papel
  desc: string;
  /** Base em Kz (inteiro) */
  base: number;
  rate?: number;
  /** IVA impresso (por defeito calculado) — permite simular erros do emitente */
  vatPrinted?: number;
  conf?: Partial<Record<FieldKey, number>>;
  journal: string;
  journalDoc?: string;
  main: string;
  vatAcc?: string;
  party?: string;
  just: string;
  newSub?: Doc["newSubaccount"];
  asset?: Omit<NonNullable<Doc["asset"]>, "decision">;
  review?: Doc["review"];
};

const kz = (n: number) => formatCents(Math.round(n * 100));

function field(ai: string | null, confidence: number): ExtractedField {
  return { ai, value: ai, confidence: ai === null ? 0 : confidence, origin: "ia" };
}

function build(s: Seed): Doc {
  const rate = s.rate ?? 14;
  const vat = s.vatPrinted ?? ivaFromBase(s.base * 100, rate) / 100;
  const c = (k: FieldKey, d = 0.97) => s.conf?.[k] ?? d;
  const fields: Record<FieldKey, ExtractedField> = {
    docType: field(s.docType, c("docType", 0.99)),
    number: field(s.number, c("number", 0.98)),
    issuerName: field(s.name, c("issuerName", 0.96)),
    issuerNif: field(s.nif, c("issuerNif", 0.95)),
    date: field(s.date, c("date", 0.97)),
    operationDate: field(null, 0),
    description: field(s.desc, c("description", 0.93)),
    base: field(kz(s.base), c("base", 0.97)),
    rate: field(`${rate}%`, c("rate", 0.99)),
    vat: field(kz(vat), c("vat", 0.96)),
    total: field(kz(s.base + vat), c("total", 0.98)),
    currency: field("AOA", 0.99),
  };
  const approved = s.review === "aprovado";
  return {
    id: s.id,
    empresaId: s.empresaId ?? "emp-1",
    batchId: s.batchId,
    kind: s.kind,
    fileName: s.file,
    page: s.page ?? 1,
    pages: s.pages ?? 1,
    fields,
    journal: s.journal,
    journalDoc: s.journalDoc ?? null,
    mainAccount: s.main,
    vatAccount: s.vatAcc ?? (s.kind === "compras" ? "34513" : "345311111"),
    partyAccount: s.party ?? (s.kind === "compras" ? "32121" : "31121"),
    justification: s.just,
    newSubaccount: s.newSub,
    asset: s.asset ? { ...s.asset, decision: null } : undefined,
    review: s.review ?? "pendente",
    reviewedBy: s.review && s.review !== "pendente" ? "Ana Paulo" : undefined,
    approvedBy: approved ? "Ana Paulo" : undefined,
    approvedAt: approved ? "2026-12-05T10:42:00" : undefined,
  };
}

const C = { kind: "compras" as const, batchId: "b-13", journal: "41" };
const V = { kind: "vendas" as const, batchId: "b-12", journal: "51", main: "6131" };

const SEEDS: Seed[] = [
  { ...C, id: "d-101", file: "compras/novembro/papelaria-kwanza-0412.pdf", docType: "FT", number: "FT 2026/0412", name: "Papelaria Kwanza, Lda", nif: "5417220190", date: "03/11/2026", desc: "Resmas de papel A4, esferográficas e pastas de arquivo", base: 85000, main: "75217", just: "Consumíveis de escritório de consumo corrente (vida útil inferior a um ano): gasto em fornecimentos e serviços de terceiros, e não activo.", review: "aprovado" },
  { ...C, id: "d-102", file: "compras/novembro/mumuila-1877.pdf", docType: "FT", number: "FT 2026/1877", name: "Distribuidora Mumuila, Lda", nif: "5401338812", date: "04/11/2026", desc: "Arroz agulha 25 kg × 120 sacos — para revenda", base: 2940000, main: "212111", vatAcc: "34511", just: "Mercadoria adquirida para revenda, de acordo com o objecto social (comércio a grosso e a retalho de produtos alimentares).", review: "aprovado" },
  { ...C, id: "d-103", file: "compras/novembro/digitalizacao-0001.pdf", page: 1, pages: 3, docType: "FT", number: "FT A/2026/335", name: "Luanda Informática, SA", nif: "5000731164", date: "07/11/2026", desc: "Computador portátil 15\" Core i7, 16 GB — Direcção financeira", base: 1250000, journal: "49", main: "1151", vatAcc: "34512", party: "371121", just: "Equipamento informático para uso administrativo durante vários anos e de valor relevante: reconhecer como imobilização corpórea (equipamento administrativo).", asset: { reason: "Bem duradouro (vida útil > 1 ano), uso continuado na actividade, valor acima do limiar de materialidade.", category: "Equipamento informático", account: "1151", usefulLifeYears: 3 } },
  { ...C, id: "d-104", file: "compras/novembro/digitalizacao-0001.pdf", page: 2, pages: 3, docType: "FT", number: "FT 2026/88231", name: "Energia Talatona, SA", nif: "5000112093", date: "05/11/2026", desc: "Fornecimento de energia eléctrica — Outubro 2026", base: 184500, main: "75212", just: "Consumo de electricidade das instalações: fornecimentos e serviços de terceiros.", review: "revisto" },
  { ...C, id: "d-105", file: "compras/novembro/digitalizacao-0001.pdf", page: 3, pages: 3, docType: "FR", number: "FR 2026/5521", name: "Ngola Combustíveis, Lda", nif: "5417009934", date: "10/11/2026", desc: "Gasóleo 200 L — viatura de distribuição LD-21-45-AB", base: 80000, vatPrinted: 12000, conf: { vat: 0.71, total: 0.84 }, main: "752131", just: "Combustível para viatura afecta à distribuição de mercadorias.", },
  { ...C, id: "d-106", file: "compras/novembro/limpeza-maianga.jpg", docType: "FT", number: "FT 2026/077", name: "Limpezas Maianga", nif: null, date: "12/11/2026", desc: "Serviço de limpeza das instalações — Novembro", base: 120000, main: "75228", just: "Serviço de limpeza das instalações: fornecimentos e serviços de terceiros." },
  { ...C, id: "d-107", file: "compras/novembro/grafica-cazenga.pdf", docType: "Proforma", number: "PF 2026/019", name: "Gráfica Cazenga, Lda", nif: "5417661203", date: "14/11/2026", desc: "Impressão de 500 catálogos de produtos", base: 310000, main: "75229", just: "Material promocional (catálogos): publicidade e propaganda." },
  { ...C, id: "d-108", file: "compras/novembro/tecnonet-3390.pdf", docType: "FT", number: "FT 2026/3390", name: "TecnoNet Angola, Lda", nif: "5417880045", date: "15/11/2026", desc: "Internet fibra 100 Mbps — mensalidade de Novembro", base: 95000, main: "75220", just: "Serviço de telecomunicações (internet): comunicação." },
  { ...C, id: "d-109", file: "compras/novembro/renda-armazem.pdf", docType: "FT", number: "FT 2026/0110", name: "Imobiliária Talatona, Lda", nif: "5401772201", date: "01/11/2026", desc: "Renda do armazém de Viana — Novembro 2026", base: 650000, main: "752211", just: "Renda mensal de armazém usado na actividade: rendas e alugueres.", review: "aprovado" },
  { ...C, id: "d-110", file: "compras/novembro/electro-benguela.pdf", docType: "FT", number: "FT 2026/0766", name: "Electro Benguela, Lda", nif: "5417302876", date: "18/11/2026", desc: "Ar condicionado 24 000 BTU, com instalação no escritório", base: 780000, journal: "49", main: "1152", vatAcc: "34512", party: "371121", just: "Equipamento instalado de forma duradoura no escritório: imobilização corpórea. Confirmar se a instalação deve ser capitalizada.", asset: { reason: "Equipamento duradouro instalado nas instalações; vida útil esperada superior a um ano.", category: "Equipamento de climatização", account: "1152", usefulLifeYears: 5 } },
  { ...C, id: "d-111", file: "compras/novembro/oficina-viana.jpg", docType: "FT", number: "FT 2026/0291", name: "Oficina Auto Viana", nif: "5417118820", date: "20/11/2026", conf: { date: 0.62, description: 0.74 }, desc: "Reparação de travões e substituição de pneus — LD-21-45-AB", base: 230000, main: "752144", just: "Manutenção corrente que não aumenta a vida útil da viatura: conservação e reparação (gasto)." },
  { ...C, id: "d-112", file: "compras/novembro/transportes-rangel.pdf", docType: "FT", number: "FT 2026/1450", name: "Transportes Rangel, Lda", nif: "5417445509", date: "22/11/2026", desc: "Transporte de mercadoria Luanda–Huambo (2 viagens)", base: 175000, main: "75225", just: "Transporte de mercadorias vendidas. Não existe subconta específica no plano: sugere-se criar 75225 — Transportes de mercadorias.", newSub: { parent: "752", name: "Transportes de mercadorias" } },
  { ...C, id: "d-113", file: "compras/novembro/hotel-baia-azul.pdf", docType: "FT", number: "FT 2026/7781", name: "Hotel Baía Azul, Lda", nif: "5417990312", date: "25/11/2026", desc: "Alojamento 2 noites — deslocação comercial ao Lobito", base: 96000, main: "75223", just: "Alojamento em deslocação de serviço: deslocações e estadas." },
  { ...C, id: "d-114", file: "compras/novembro/papelaria-kwanza-0398.pdf", docType: "FT", number: "FT 2026/0398", name: "Papelaria Kwanza, Lda", nif: "5417220190", date: "28/10/2026", desc: "Toners para impressora laser (×4)", base: 64000, main: "75217", just: "Consumíveis de escritório: material de escritório." },
  { ...C, id: "d-115", file: "compras/novembro/mumuila-1921.pdf", docType: "FT", number: "FT 2026/1921", name: "Distribuidora Mumuila, Lda", nif: "5401338812", date: "26/11/2026", desc: "Óleo alimentar 20 L × 60 — para revenda", base: 1080000, main: "212111", vatAcc: "34511", just: "Mercadoria para revenda.", review: "revisto" },
  { ...C, id: "d-116", file: "compras/novembro/aguas-kilamba.jpg", docType: "RC", number: "RC 2026/4410", name: "Águas do Kilamba, EP", nif: "5000220871", date: "27/11/2026", conf: { number: 0.81 }, desc: "Pagamento de água — Outubro 2026", base: 18500, main: "75211", just: "Consumo de água das instalações." },

  { ...V, id: "d-201", file: "vendas/novembro/ft-a-0901.pdf", docType: "FT", number: "FT 2026/A/0901", name: "Supermercado Kilamba, Lda", nif: "5417556610", date: "02/11/2026", desc: "Arroz agulha 25 kg × 40 sacos", base: 1120000, just: "Venda de mercadorias (actividade principal).", review: "aprovado" },
  { ...V, id: "d-202", file: "vendas/novembro/ft-a-0902.pdf", docType: "FT", number: "FT 2026/A/0902", name: "Cantina Escolar Benfica", nif: "5417690021", date: "06/11/2026", desc: "Óleo alimentar 20 L × 15", base: 330000, just: "Venda de mercadorias." },
  { ...V, id: "d-203", file: "vendas/novembro/ft-a-0903.pdf", docType: "FT", number: "FT 2026/A/0903", name: "Restaurante Ilha Mar, Lda", nif: "5417330958", conf: { issuerNif: 0.68 }, date: "09/11/2026", desc: "Mercadorias diversas (arroz, óleo, açúcar)", base: 412500, just: "Venda de mercadorias." },
  { ...V, id: "d-204", file: "vendas/novembro/fr-a-0904.pdf", docType: "FR", number: "FR 2026/A/0904", name: "Consumidor final", nif: null, date: "13/11/2026", desc: "Venda a dinheiro — balcão", base: 45000, journal: "56", party: "4511", just: "Venda a pronto pagamento ao balcão (caixa)." },
  { ...V, id: "d-205", file: "vendas/novembro/ft-a-0905.pdf", docType: "FT", number: "FT 2026/A/0905", name: "Hotel Baía Azul, Lda", nif: "5417990312", date: "24/11/2026", desc: "Fornecimento mensal de mercadorias", base: 860000, just: "Venda de mercadorias.", review: "revisto" },

  { id: "d-301", empresaId: "emp-2", kind: "compras", batchId: "b-09", journal: "41", file: "novembro/compras/ft-221.pdf", docType: "FT", number: "FT 2026/221", name: "Papelaria Kwanza, Lda", nif: "5417220190", date: "05/11/2026", desc: "Material de escritório diverso", base: 42000, main: "75217", just: "Consumíveis de escritório." },
  { id: "d-302", empresaId: "emp-2", kind: "vendas", batchId: "b-09", journal: "51", file: "novembro/vendas/ft-b-118.pdf", docType: "FT", number: "FT 2026/B/118", name: "Kianda Comércio, Lda", nif: "5417038291", date: "12/11/2026", desc: "Serviços de consultoria fiscal — Novembro", base: 520000, main: "6211", just: "Prestação de serviços (actividade principal)." },
];

export const SEED_DOCS: Doc[] = SEEDS.map(build);

export const SEED_ASSETS: Asset[] = [
  { id: "a-1", empresaId: "emp-1", code: "AF-0001", name: "Viatura ligeira de mercadorias LD-21-45-AB", acquisitionDate: "2024-03-15", supplier: "Auto Kilamba, Lda", invoice: "FT 2024/0217", costCents: 1850000000, account: "1142", usefulLifeYears: 4, method: "quotas_constantes", location: "Armazém de Viana", state: "em_utilizacao" },
  { id: "a-2", empresaId: "emp-1", code: "AF-0002", name: "Mobiliário de escritório (6 secretárias e cadeiras)", acquisitionDate: "2025-02-10", supplier: "Móveis Maculusso, Lda", invoice: "FT 2025/0042", costCents: 145000000, account: "1153", usefulLifeYears: 8, method: "quotas_constantes", location: "Escritório Talatona", state: "em_utilizacao" },
  { id: "a-3", empresaId: "emp-1", code: "AF-0003", name: "Servidor e equipamento de rede", acquisitionDate: "2025-09-01", supplier: "Luanda Informática, SA", invoice: "FT A/2025/611", costCents: 230000000, account: "1151", usefulLifeYears: 3, method: "quotas_constantes", location: "Escritório Talatona", state: "em_utilizacao" },
  { id: "a-4", empresaId: "emp-1", code: "AF-0004", name: "Impressora multifunções", acquisitionDate: "2023-06-20", supplier: "Luanda Informática, SA", invoice: "FT A/2023/129", costCents: 38000000, account: "1151", usefulLifeYears: 3, method: "quotas_constantes", location: "—", state: "abatido" },
];

function balanceteFor(): BalanceteState["lines"] {
  const L = (account: string, name: string, d: number, c: number) => ({ account, name, debitCents: d * 100, creditCents: c * 100 });
  const lines = [
    L("1142", "Veiculos mistos e ligeiros", 18500000, 0),
    L("1151", "Equipamento informatico", 2300000, 0),
    L("1153", "Mobiliário", 1450000, 0),
    L("1814", "Equipamento de carga e transp", 0, 12333333),
    L("1815", "Equipamento administrativo", 0, 1211632),
    L("2611", "Mp-Existências", 6420000, 0),
    L("31121", "Nacionais", 4870000, 0),
    L("32121", "Nacionais", 0, 3940000),
    L("34513", "Outros Bens e Serviços", 312000, 0),
    L("345311111", "IVA Liq. - Op. gerais - M. Int. -", 0, 1260000),
    L("43101", "Banco ...", 9860000, 0),
    L("4511", "Caixa Kwanza", 250000, 0),
    L("4715", "Transferências de caixa", 35000, 0),
    L("511", "Capital Inicial", 0, 10000000),
    L("551", "Reservas legais", 0, 2000000),
    L("6131", "Mercado nacional", 0, 30900000),
    L("7161", "Mr - cevc", 21300000, 0),
    L("75217", "Material de escritório", 640000, 0),
    L("752211", "Rendas de imóveis", 6500000, 0),
  ];
  // Resultados transitados fecham o balancete (dados de exemplo equilibrados).
  const d = lines.reduce((a, l) => a + l.debitCents, 0);
  const c = lines.reduce((a, l) => a + l.creditCents, 0);
  lines.push({ account: "8111", name: "Resultado do ano", debitCents: 0, creditCents: d - c });
  return lines.sort((a, b) => compareAccounts(a.account, b.account));
}

export const SEED_BALANCETES: BalanceteState[] = [
  { empresaId: "emp-1", fileName: "balancete-kianda-2026-10.xlsx", referenceDate: "2026-10-31", lines: balanceteFor(), acknowledged: [] },
];

export const SEED_HISTORY: HistoryEntry[] = [
  { id: "h-1", entity: "documento", entityId: "d-101", field: "Estado de revisão", before: "Pendente", after: "Revisto", user: "Ana Paulo", at: "2026-12-05T10:31:00" },
  { id: "h-2", entity: "documento", entityId: "d-101", field: "Estado de revisão", before: "Revisto", after: "Aprovado", user: "Ana Paulo", at: "2026-12-05T10:42:00" },
  { id: "h-3", entity: "documento", entityId: "d-109", field: "Descrição", before: "Renda armazem Viana Nov", after: "Renda do armazém de Viana — Novembro 2026", user: "Ana Paulo", at: "2026-12-05T11:02:00" },
  { id: "h-4", entity: "documento", entityId: "d-109", field: "Estado de revisão", before: "Pendente", after: "Aprovado", user: "Ana Paulo", at: "2026-12-05T11:03:00" },
  { id: "h-5", entity: "documento", entityId: "d-104", field: "Conta principal", before: "75219 Outros fornecimentos", after: "75212 Electricidade", user: "Ana Paulo", at: "2026-12-06T09:15:00" },
  { id: "h-6", entity: "documento", entityId: "d-104", field: "Estado de revisão", before: "Pendente", after: "Revisto", user: "Ana Paulo", at: "2026-12-06T09:16:00" },
];

/** Enquadramento fiscal inicial: o do registo da empresa, desde o início de actividade. */
export const SEED_REGIMES: RegimeChange[] = EMPRESAS.map((e) => ({
  id: `r-${e.id}`,
  empresaId: e.id,
  ivaRegime: e.ivaRegime,
  iiRegime: e.iiRegime,
  from: e.startDate,
  note: "Enquadramento no registo da empresa",
  user: "Ana Paulo",
  at: `${e.startDate}T09:00:00`,
}));
