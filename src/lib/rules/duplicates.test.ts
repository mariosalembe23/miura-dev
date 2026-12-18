import { describe, expect, it } from "vitest";
import { duplicateKey, findDuplicates } from "./duplicates";

describe("duplicados", () => {
  const a = { id: "a", issuerNif: "5417220190", number: "FT 2026/0412", date: "2026-11-03" };
  it("mesmo NIF, número e data são duplicados", () => {
    const b = { ...a, id: "b", number: "ft 2026/0412" };
    expect(findDuplicates([a, b]).get("a")).toEqual(["b"]);
    expect(findDuplicates([a, b]).get("b")).toEqual(["a"]);
  });
  it("data diferente não é duplicado", () => {
    expect(findDuplicates([a, { ...a, id: "b", date: "2026-11-04" }]).size).toBe(0);
  });
  it("sem NIF, número ou data não se compara", () => {
    expect(duplicateKey({ ...a, issuerNif: null })).toBeNull();
    expect(findDuplicates([{ ...a, number: null }, { ...a, id: "b", number: null }]).size).toBe(0);
  });
});
