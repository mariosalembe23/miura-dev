import { describe, expect, it } from "vitest";
import { folderOf, groupDocs, type GroupInput } from "./grouping";

const doc = (o: Partial<GroupInput>): GroupInput => ({
  kind: "compras",
  fileName: "compras/novembro/a.pdf",
  date: "2026-11-03",
  partyName: "Papelaria Kwanza, Lda",
  partyNif: "5417220190",
  review: "pendente",
  totalCents: 10_000,
  ...o,
});

describe("groupDocs", () => {
  it("agrupa por mês, mais recente primeiro e data em falta no fim", () => {
    const g = groupDocs([doc({ date: "2026-10-28" }), doc({ date: null }), doc({ date: "2026-11-03" }), doc({ date: "2025-12-01" })], "mes", (d) => d);
    expect(g.map((x) => x.label)).toEqual(["Novembro 2026", "Outubro 2026", "Dezembro 2025", "Data em falta"]);
  });

  it("soma compras e vendas em separado, em cêntimos, e conta totais em falta", () => {
    const [g] = groupDocs(
      [doc({ totalCents: 9_690_000 }), doc({ totalCents: 1 }), doc({ kind: "vendas", totalCents: 500 }), doc({ totalCents: null })],
      "mes",
      (d) => d,
    );
    expect(g.totals).toEqual({ compras: 9_690_001, vendas: 500 });
    expect(g.missingTotals).toBe(1);
    expect(g.rows).toHaveLength(4);
  });

  it("agrupa por NIF e separa quem não tem NIF", () => {
    const g = groupDocs(
      [doc({}), doc({ partyName: "Papelaria Kwanza" }), doc({ partyNif: null, partyName: "Limpezas Maianga" }), doc({ partyNif: null, partyName: null })],
      "entidade",
      (d) => d,
    );
    expect(g).toHaveLength(3);
    expect(g.map((x) => x.label)).toEqual(["Limpezas Maianga", "Papelaria Kwanza, Lda", "Fornecedor / cliente em falta"]);
    expect(g[0].hint).toBe("NIF em falta");
    expect(g[1].rows).toHaveLength(2);
    expect(g[1].hint).toBe("NIF 5417220190");
    expect(g.at(-1)?.label).toBe("Fornecedor / cliente em falta");
  });

  it("conta os que faltam aprovar e ordena a revisão pelo fluxo", () => {
    const g = groupDocs([doc({ review: "aprovado" }), doc({ review: "revisto" }), doc({ review: "pendente" })], "revisao", (d) => d);
    expect(g.map((x) => x.label)).toEqual(["Pendentes", "Revistos", "Aprovados"]);
    expect(g.map((x) => x.pending)).toEqual([1, 1, 0]);
  });

  it("agrupa pela subpasta do ficheiro", () => {
    expect(folderOf("compras/novembro/a.pdf")).toBe("compras/novembro");
    expect(folderOf("a.pdf")).toBe("");
    const g = groupDocs([doc({ fileName: "vendas/x.pdf" }), doc({ fileName: "a.pdf" }), doc({})], "pasta", (d) => d);
    expect(g.map((x) => x.label)).toEqual(["compras/novembro", "vendas", "Sem subpasta"]);
  });
});
