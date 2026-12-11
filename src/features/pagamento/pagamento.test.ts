import { describe, expect, it } from "vitest";
import { annualSaving, getPlan, planPrice, suggestSubscription } from "./plans";
import { maskPhone, phoneSchema } from "./schema";

describe("pagamento", () => {
  it.each(["923456789", "923 456 789", "+244 923 456 789", "00244923456789"])("aceita %s", (v) => expect(phoneSchema.parse(v)).toBe("923456789"));
  it.each(["", "823456789", "92345678", "9234567890", "923 45a 789"])("recusa %j", (v) => expect(phoneSchema.safeParse(v).success).toBe(false));
  it.each([
    ["923", "923"],
    ["9234", "923 4"],
    ["923456789", "923 456 789"],
    ["9234567891", "923 456 789"],
    ["92a3-4", "923 4"],
    ["+244 923 456 789", "923 456 789"],
    ["00244923456789", "923 456 789"],
    ["244923456789", "923 456 789"],
  ])("formata %s", (typed, masked) => expect(maskPhone(typed)).toBe(masked));

  it("sugere o plano", () => {
    const suggest = (query: string, companies: string) => suggestSubscription(new URLSearchParams(query), companies);
    expect(suggest("plano=gabinete&periodo=anual", "1")).toEqual({ plan: "gabinete", billing: "anual" });
    expect(suggest("plano=outro&periodo=outro", "1")).toEqual({ plan: "essencial", billing: "mensal" });
    expect(suggest("", "2-10").plan).toBe("gabinete");
    expect(suggest("", "10+").plan).toBe("personalizado");
  });

  it("calcula o preço de cada período", () => {
    const plan = getPlan("essencial");
    expect(planPrice(plan, "mensal")).toBe(35_000_00);
    expect(planPrice(plan, "anual")).toBe(350_000_00);
    expect(planPrice(plan, "anual")! + annualSaving(plan)).toBe(12 * 35_000_00);
    expect(planPrice(getPlan("personalizado"), "anual")).toBeNull();
  });
});
