import { describe, expect, it } from "vitest";
import { passwordStrength } from "./password-strength";

describe("força da palavra-passe", () => {
  it.each([
    ["", "vazia"],
    ["Ab3$xyz", "fraca"],
    ["1234567890", "fraca"],
    ["aaaaaaaaaaaaaaaa", "fraca"],
    ["Kz7!Kz7!Kz7!Kz7!", "fraca"],
    ["cafemanhas", "média"],
    ["cafe-da-manha-em-luanda", "forte"],
    ["Kz7!mBq2#vLp", "forte"],
  ])("%s → %s", (password, level) => expect(passwordStrength(password).level).toBe(level));

  it("não passa de 100", () => expect(passwordStrength("Kz7!mBq2#vLp".repeat(5)).value).toBe(100));
});
