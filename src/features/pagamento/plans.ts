import { Briefcase01Icon, Building03Icon, City01Icon } from "@hugeicons/core-free-icons";

export type PlanId = "essencial" | "gabinete" | "personalizado";
export type Billing = "mensal" | "anual";
export type Subscription = { plan: PlanId; billing: Billing };

/** Meses pagos no plano anual: os restantes são oferecidos. TODO(preços): desconto provisório. */
const PAID_MONTHS = 10;
export const FREE_MONTHS = 12 - PAID_MONTHS;

// TODO(preços): valores e limites provisórios, a definir pela equipa MIURA antes de publicar.
export const PLANS = [
  {
    id: "essencial",
    name: "Essencial",
    icon: Building03Icon,
    priceCents: 35_000_00,
    badge: "1 empresa",
    text: "Para quem acompanha uma empresa.",
    summary: "1 empresa, 300 documentos por mês",
    limits: { empresas: 1, documentos: 300 },
    includes: "",
    features: ["Até 300 documentos por mês", "Leitura, validação e classificação", "Ecrã de revisão com histórico", "Mapa de receitas e despesas em Excel"],
    cta: "Começar",
    featured: false,
  },
  {
    id: "gabinete",
    name: "Gabinete",
    icon: Briefcase01Icon,
    priceCents: 95_000_00,
    badge: "10 empresas",
    text: "Para gabinetes com várias empresas.",
    summary: "Até 10 empresas, 2 000 documentos por mês",
    limits: { empresas: 10, documentos: 2000 },
    includes: "Tudo do Essencial, mais:",
    features: ["Até 2 000 documentos por mês", "Balancete e saldos iniciais", "Meios fixos e depreciação", "Plano de contas e diários por empresa", "Suporte prioritário"],
    cta: "Começar",
    featured: true,
  },
  {
    id: "personalizado",
    name: "Personalizado",
    icon: City01Icon,
    priceCents: null,
    badge: "Sem limite",
    text: "Para grandes volumes e necessidades próprias.",
    summary: "Empresas e documentos à medida",
    limits: { empresas: null, documentos: null },
    includes: "Tudo do Gabinete, mais:",
    features: ["Empresas sem limite", "Volume de documentos à medida", "Ajuda a configurar o plano de contas", "Acompanhamento dedicado"],
    cta: "Falar connosco",
    featured: false,
  },
] as const;

export type Plan = (typeof PLANS)[number];

export function getPlan(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

/** Valor a pagar em cada período, em cêntimos; `null` quando o preço é combinado. */
export function planPrice(plan: Plan, billing: Billing): number | null {
  if (plan.priceCents === null) return null;
  return billing === "anual" ? plan.priceCents * PAID_MONTHS : plan.priceCents;
}

/** Quanto se poupa por ano face a pagar mês a mês. */
export function annualSaving(plan: Plan): number {
  return (plan.priceCents ?? 0) * FREE_MONTHS;
}

export const PER: Record<Billing, string> = { mensal: "Kz / mês", anual: "Kz / ano" };

export function signUpHref({ plan, billing }: Subscription): string {
  return `/criar-conta?plano=${plan}&periodo=${billing}`;
}

/** Plano e período pré-seleccionados: os escolhidos no site ou, sem escolha, o plano que cobre as empresas indicadas. */
export function suggestSubscription(query: URLSearchParams, companies: string): Subscription {
  const asked = PLANS.find((p) => p.id === query.get("plano"))?.id;
  const fitting = companies === "1" ? "essencial" : companies === "10+" ? "personalizado" : "gabinete";
  return { plan: asked ?? fitting, billing: query.get("periodo") === "anual" ? "anual" : "mensal" };
}
