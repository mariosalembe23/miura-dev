import { describe, expect, it } from "vitest";
import { mergePicked, toPicked } from "./drop";
import { analyzeFolder, countDuplicates, kindFromPath } from "./folder";

const file = (name: string, body = "x") => new File([body], name, { lastModified: 1 });

describe("selecção de documentos", () => {
  it("aceita um ficheiro solto, sem tipo", () => {
    const a = analyzeFolder([{ key: "1", name: "ft.PDF", path: "ft.PDF", size: 10 }]);
    expect(a.accepted).toHaveLength(1);
    expect(a.byKind).toEqual({ compras: 0, vendas: 0, sem_tipo: 1 });
  });

  it("identifica o tipo pela subpasta e ignora formatos não aceites", () => {
    const a = analyzeFolder([
      { key: "1", name: "a.pdf", path: "Kianda/2026/compras/a.pdf", size: 1 },
      { key: "2", name: "b.jpg", path: "Kianda/2026/Vendas/b.jpg", size: 2 },
      { key: "3", name: "c.xlsx", path: "Kianda/2026/c.xlsx", size: 4 },
    ]);
    expect(a.byKind).toEqual({ compras: 1, vendas: 1, sem_tipo: 0 });
    expect(a.rejected.map((f) => f.key)).toEqual(["3"]);
    expect(a.totalSize).toBe(3);
    expect(kindFromPath("compras.pdf")).toBeNull();
  });

  it("junta ficheiros soltos e de pastas sem repetir os já escolhidos nem os ocultos", () => {
    const first = mergePicked([], [toPicked(file("a.pdf"))]);
    const next = mergePicked(first, [toPicked(file("a.pdf")), toPicked(file("a.pdf"), "pasta/a.pdf"), toPicked(file(".DS_Store"), "pasta/.DS_Store")]);
    expect(next.map((p) => p.path)).toEqual(["a.pdf", "pasta/a.pdf"]);
    expect(mergePicked(next, [toPicked(file("a.pdf"))])).toBe(next);
  });

  it("conta duplicados pelo conteúdo", () => {
    expect(countDuplicates(["h1", "h2", "h1", "h1"])).toBe(2);
  });
});
