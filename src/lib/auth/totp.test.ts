import { describe, expect, it } from "vitest";
import { base32Decode, base32Encode, generateRecoveryCodes, generateSecret, totp, verifyTotp } from "./totp";

// RFC 6238, anexo B: segredo ASCII "12345678901234567890" (SHA-1)
const RFC_SECRET = base32Encode(new TextEncoder().encode("12345678901234567890"));

describe("totp", () => {
  it("base32 ida e volta", () => {
    const bytes = new Uint8Array([0, 1, 2, 250, 255, 128, 77]);
    expect([...base32Decode(base32Encode(bytes))]).toEqual([...bytes]);
    expect(RFC_SECRET).toBe("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  });
  it("vectores do RFC 6238 (8 dígitos)", async () => {
    expect(await totp(RFC_SECRET, 59, 8)).toBe("94287082");
    expect(await totp(RFC_SECRET, 1111111109, 8)).toBe("07081804");
    expect(await totp(RFC_SECRET, 2000000000, 8)).toBe("69279037");
  });
  it("verifica com uma janela de ±30 s", async () => {
    const code = await totp(RFC_SECRET, 1_000_000);
    expect(await verifyTotp(RFC_SECRET, code, 1_000_000)).toBe(true);
    expect(await verifyTotp(RFC_SECRET, code, 1_000_030)).toBe(true);
    expect(await verifyTotp(RFC_SECRET, code, 1_000_120)).toBe(false);
    expect(await verifyTotp(RFC_SECRET, "12ab56", 1_000_000)).toBe(false);
  });
  it("segredos e códigos de recuperação novos", () => {
    expect(generateSecret()).toMatch(/^[A-Z2-7]{32}$/);
    const codes = generateRecoveryCodes();
    expect(codes).toHaveLength(8);
    expect(codes[0]).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  });
});
