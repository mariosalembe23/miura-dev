import { describe, expect, it } from "vitest";
import { detectKind, suggestPeriod } from "./period";
import { trialBalance, trialBalanceTotals } from "./trial-balance";
import { validateDocument } from "./validation";
import { regimeAt } from "./regime";

describe("suggestPeriod", () => {
  it("sugere o mês com mais documentos e conta os de fora", () => {
    const s = suggestPeriod(["2026-11-03", "2026-11-20", "2026-10-28", null, "2026-11-30"]);
    expect(s).toEqual({ period: { start: "2026-11-01", end: "2026-11-30" }, inside: 3, outside: 1, undated: 1 });
  });
  it("em empate escolhe o mês mais recente e acerta o último dia", () => {
    expect(suggestPeriod(["2028-01-10", "2028-02-02"])?.period).toEqual({ start: "2028-02-01", end: "2028-02-29" });
  });
  it("sem datas legíveis não sugere nada", () => {
    expect(suggestPeriod([null, "03/11/2026"])).toBeNull();
    expect(suggestPeriod([])).toBeNull();
  });
});

describe("detectKind", () => {
  it("emitida pela empresa é venda; emitida para a empresa é compra", () => {
    expect(detectKind("5417038291", "5417038291", "5417556610")).toBe("vendas");
    expect(detectKind("5417038291", "5401338812", "541 703 8291")).toBe("compras");
  });
  it("sem correspondência ou ambígua fica por identificar", () => {
    expect(detectKind("5417038291", "5401338812", null)).toBeNull();
    expect(detectKind("5417038291", "5417038291", "5417038291")).toBeNull();
    expect(detectKind("", "5417038291", null)).toBeNull();
  });
});

describe("trialBalance", () => {
  const opening = [
    { account: "43.1", debitCents: 500_000, creditCents: 0 },
    { account: "51", debitCents: 0, creditCents: 500_000 },
  ];
  const movements = [
    { side: "D" as const, account: "75.2.17", amountCents: 8_500_000 },
    { side: "D" as const, account: "34.5.1.3", amountCents: 1_190_000 },
    { side: "C" as const, account: "32.1.2.1", amountCents: 9_690_000 },
    { side: "D" as const, account: "32.1.2.1", amountCents: 9_690_000 },
    { side: "C" as const, account: "43.1", amountCents: 9_690_000 },
  ];
  it("soma saldos iniciais e movimentos e põe o saldo de um só lado", () => {
    const lines = trialBalance(opening, movements);
    const bank = lines.find((l) => l.account === "43.1")!;
    expect(bank).toEqual({ account: "43.1", debitCents: 0, creditCents: 9_690_000, debitBalanceCents: 0, creditBalanceCents: 9_190_000 });
    const supplier = lines.find((l) => l.account === "32.1.2.1")!;
    expect(supplier.debitBalanceCents + supplier.creditBalanceCents).toBe(0);
  });
  it("fica equilibrado quando as entradas estão equilibradas", () => {
    const t = trialBalanceTotals(trialBalance(opening, movements));
    expect(t.debitCents).toBe(t.creditCents);
    expect(t.debitBalanceCents).toBe(t.creditBalanceCents);
  });
});

describe("validação sem período", () => {
  it("não marca a data como fora do período quando ele ainda não existe", () => {
    const r = validateDocument({
      kind: "compras",
      docType: "FT",
      number: "FT 1",
      issuerName: "X",
      issuerNif: "5417220190",
      date: "2026-11-03",
      description: "d",
      base: "100,00",
      rate: "14%",
      vat: "14,00",
      total: "114,00",
      period: null,
      ivaRegime: "geral",
      entry: [],
      accountExists: () => true,
    });
    expect(r.find((x) => x.code === "F05")?.status).toBe("conforme");
  });
});

describe("regimeAt", () => {
  const changes = [
    { from: "2019-03-04", at: "2019-03-04T09:00:00", iva: "transitorio" },
    { from: "2026-11-01", at: "2026-10-20T10:00:00", iva: "geral" },
    { from: "2026-11-01", at: "2026-10-25T10:00:00", iva: "nao_sujeicao" },
  ];
  it("usa o regime em vigor na data do documento", () => {
    expect(regimeAt(changes, "2026-10-31")?.iva).toBe("transitorio");
    expect(regimeAt(changes, "2026-11-03")?.iva).toBe("nao_sujeicao");
  });
  it("antes de qualquer alteração não há regime", () => {
    expect(regimeAt(changes, "2018-01-01")).toBeNull();
  });
});
