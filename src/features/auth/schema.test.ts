import { describe, expect, it } from "vitest";
import { accountSchema, companySchema, fieldErrors, fiscalSchema, workSchema } from "./schema";

describe("criação de conta", () => {
  it("valida a conta", () => {
    expect(fieldErrors(accountSchema, { name: "Ana Paulo", email: " ana@gabinete.ao ", password: "dez-letras-ok" })).toEqual({});
    expect(Object.keys(fieldErrors(accountSchema, { name: "A", email: "ana@", password: "curta" }))).toEqual(["name", "email", "password"]);
  });

  it("só pede o nome do gabinete a quem trabalha num gabinete", () => {
    expect(fieldErrors(workSchema, { mode: "independente", office: "", companies: "1" })).toEqual({});
    expect(fieldErrors(workSchema, { mode: "gabinete", office: "", companies: "1" })).toHaveProperty("office");
    expect(Object.keys(fieldErrors(workSchema, { mode: "gabinete", office: "", companies: "" })).sort()).toEqual(["companies", "office"]);
  });

  it("usa as regras do cadastro de empresas e não assume regimes fiscais", () => {
    expect(fieldErrors(companySchema, { name: "Kianda, Lda", nif: "123", startDate: "2020-01-01", activity: "Comércio", purpose: "Comércio a retalho" })).toEqual({
      nif: expect.stringContaining("NIF inválido"),
    });
    expect(Object.keys(fieldErrors(fiscalSchema, { ivaRegime: "", iiRegime: "", address: "Rua 1, Luanda" }))).toEqual(["ivaRegime", "iiRegime"]);
  });
});
