import { describe, expect, it } from "vitest";
import { formatCents, ivaFromBase, parseKz, parseRate } from "./money";
import { buildEntry, isBalanced, totals } from "./entries";
import { accumulatedAt, depreciationSchedule } from "./depreciation";
import { validateBalancete } from "./balancete";
import { isValidNif, overallStatus, validateDocument, type DocumentInput } from "./validation";

describe("money", () => {
  it("lê valores no formato angolano", () => {
    expect(parseKz("85 000,00")).toBe(8_500_000);
    expect(parseKz("1 234 567,89 Kz")).toBe(123_456_789);
    expect(parseKz("85.000,50")).toBe(8_500_050);
    expect(parseKz("11900")).toBe(1_190_000);
    expect(parseKz("")).toBeNull();
    expect(parseKz(null)).toBeNull();
    expect(parseKz("abc")).toBeNull();
  });
  it("lê taxas", () => {
    expect(parseRate("14%")).toBe(14);
    expect(parseRate("7")).toBe(7);
    expect(parseRate("x")).toBeNull();
  });
  it("calcula o IVA ao cêntimo", () => {
    expect(ivaFromBase(8_500_000, 14)).toBe(1_190_000);
    expect(ivaFromBase(333, 14)).toBe(47);
  });
  it("formata cêntimos", () => {
    expect(formatCents(9_690_000)).toBe("96 900,00");
    expect(formatCents(-150)).toBe("-1,50");
  });
});

describe("entries", () => {
  const c = { journal: "1", mainAccount: "75.2.17", vatAccount: "34.5.1.3", partyAccount: "32.1.2.1" };
  it("compra de material de escritório (exemplo do CLAUDE.md)", () => {
    const lines = buildEntry("compras", c, 8_500_000, 1_190_000);
    expect(lines).toEqual([
      { side: "D", account: "75.2.17", amountCents: 8_500_000 },
      { side: "D", account: "34.5.1.3", amountCents: 1_190_000 },
      { side: "C", account: "32.1.2.1", amountCents: 9_690_000 },
    ]);
    expect(isBalanced(lines)).toBe(true);
  });
  it("sem direito à dedução: o IVA integra o custo", () => {
    const lines = buildEntry("compras", c, 8_500_000, 1_190_000, { vatDeductible: false });
    expect(lines).toEqual([
      { side: "D", account: "75.2.17", amountCents: 9_690_000 },
      { side: "C", account: "32.1.2.1", amountCents: 9_690_000 },
    ]);
    expect(isBalanced(lines)).toBe(true);
  });
  it("vendas não mudam com a dedutibilidade", () => {
    expect(buildEntry("vendas", c, 100, 14, { vatDeductible: false })).toHaveLength(3);
  });
  it("sem IVA não gera linha de IVA", () => {
    expect(buildEntry("vendas", c, 100, 0)).toHaveLength(2);
  });
  it("detecta desequilíbrio", () => {
    expect(totals([{ side: "D", account: "x", amountCents: 10 }]).difference).toBe(10);
  });
});

describe("depreciation", () => {
  it("quotas constantes com duodécimos no 1.º ano e fecho exacto", () => {
    const rows = depreciationSchedule(120_000, "2026-07-15", 4);
    expect(rows[0]).toMatchObject({ year: 2026, months: 6, quotaCents: 15_000 });
    expect(rows.at(-1)!.accumulatedCents).toBe(120_000);
    expect(rows.at(-1)!.bookValueCents).toBe(0);
    expect(rows.reduce((a, r) => a + r.months, 0)).toBe(48);
  });
  it("acumulada num ano", () => {
    expect(accumulatedAt(120_000, "2026-01-01", 4, 2027)).toBe(60_000);
  });
});

describe("balancete", () => {
  const plan = new Map([
    ["45", "devedora" as const],
    ["51", "credora" as const],
  ]);
  it("aceita balancete equilibrado", () => {
    const res = validateBalancete(
      [
        { account: "45", name: "Caixa", debitCents: 100, creditCents: 0 },
        { account: "51", name: "Capital", debitCents: 0, creditCents: 100 },
      ],
      plan,
    );
    expect(res.balanced).toBe(true);
    expect(res.issues).toHaveLength(0);
  });
  it("assinala natureza incoerente e contas inexistentes", () => {
    const res = validateBalancete(
      [
        { account: "45", name: "Caixa", debitCents: 0, creditCents: 50 },
        { account: "99", name: "?", debitCents: 50, creditCents: 0 },
      ],
      plan,
    );
    expect(res.issues.map((i) => i.rule)).toEqual(["B03", "B02"]);
  });
});

describe("validation", () => {
  const base: DocumentInput = {
    kind: "compras",
    docType: "FT",
    number: "FT 2026/118",
    issuerName: "Papelaria Central, Lda",
    issuerNif: "5417000123",
    date: "2026-11-12",
    description: "Material de escritório",
    base: "85 000,00",
    rate: "14%",
    vat: "11 900,00",
    total: "96 900,00",
    period: { start: "2026-11-01", end: "2026-11-30" },
    ivaRegime: "geral",
    entry: buildEntry("compras", { journal: "1", mainAccount: "75.2.17", vatAccount: "34.5.1.3", partyAccount: "32.1.2.1" }, 8_500_000, 1_190_000),
    accountExists: () => true,
  };

  it("factura correcta é conforme", () => {
    expect(overallStatus(validateDocument(base))).toBe("conforme");
  });
  it("NIF em falta requer revisão (e afecta IVA e Imposto Industrial)", () => {
    const res = validateDocument({ ...base, issuerNif: null });
    expect(overallStatus(res)).toBe("requer_revisao");
    expect(res.filter((r) => r.status === "requer_revisao").map((r) => r.code)).toEqual(["F03", "I04", "II01"]);
  });
  it("IVA mal calculado requer revisão", () => {
    const res = validateDocument({ ...base, vat: "12 900,00", total: "97 900,00" });
    expect(res.find((r) => r.code === "I02")?.status).toBe("requer_revisao");
  });
  it("proforma não é conforme", () => {
    expect(overallStatus(validateDocument({ ...base, docType: "Proforma" }))).toBe("nao_conforme");
  });
  it("conta inexistente requer revisão", () => {
    const res = validateDocument({ ...base, accountExists: (c) => c !== "75.2.17" });
    expect(res.find((r) => r.code === "C01")?.status).toBe("requer_revisao");
  });
  it("NIF: colectiva e singular", () => {
    expect(isValidNif("5417000123")).toBe(true);
    expect(isValidNif("004512345LA041")).toBe(true);
    expect(isValidNif("123")).toBe(false);
  });
});

import { normalizeNif, parseDatePt } from "./normalize";

describe("normalize", () => {
  it("datas", () => {
    expect(parseDatePt("12/11/2026")).toBe("2026-11-12");
    expect(parseDatePt("2026-11-12")).toBe("2026-11-12");
    expect(parseDatePt("31/02/2026")).toBeNull();
    expect(parseDatePt("ontem")).toBeNull();
  });
  it("NIF", () => {
    expect(normalizeNif(" 541 703-8291 ")).toBe("5417038291");
    expect(normalizeNif("")).toBeNull();
  });
});

import { accumulatedUntil } from "./depreciation";

describe("accumulatedUntil", () => {
  it("conta meses desde o mês de aquisição, inclusive", () => {
    // 4 800,00 Kz em 4 anos = 100,00 Kz/mês; Mar/2024 → Out/2026 = 32 meses
    expect(accumulatedUntil(480000, "2024-03-15", 4, "2026-10-31")).toBe(320000);
  });
  it("não passa do custo nem fica negativo", () => {
    expect(accumulatedUntil(480000, "2024-03-15", 4, "2030-01-31")).toBe(480000);
    expect(accumulatedUntil(480000, "2024-03-15", 4, "2023-01-31")).toBe(0);
  });
});
