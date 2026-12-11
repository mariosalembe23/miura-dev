/**
 * Pagamentos SIMULADOS: nada é cobrado.
 * TODO(pagamentos): Server Actions ligadas ao prestador escolhido. O valor sai do plano guardado no
 * servidor, nunca do browser, e a conta só fica activa com a confirmação (webhook) do prestador.
 */

export type PaymentReference = { entity: string; reference: string };

/** Entidade e referência a zeros de propósito: não podem ser pagas por engano. */
export async function createReference(): Promise<PaymentReference> {
  await wait(700);
  return { entity: "00000", reference: "000 000 000" };
}

/** Segundos que a pessoa tem para aceitar o pedido no Multicaixa Express. */
export const EXPRESS_SECONDS = 60;

/** Na simulação, o pedido é aceite ao fim de 10 segundos, excepto com este número, que o deixa expirar. */
export function simulatedAcceptance(phone: string): number | null {
  return phone === "900000000" ? null : 10;
}

/** Pedido do plano personalizado. TODO: enviar à equipa comercial; por agora não chega a ninguém. */
export async function requestProposal(): Promise<void> {
  await wait(700);
}

export async function checkReference(): Promise<boolean> {
  await wait(900);
  return true;
}

function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
