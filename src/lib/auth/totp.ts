/**
 * Códigos de verificação em dois passos (TOTP, RFC 6238), compatíveis com Google Authenticator,
 * Microsoft Authenticator, 1Password, etc. Usa a Web Crypto (HMAC-SHA1), no browser e no servidor.
 * TODO(Supabase): no produto, o segredo é guardado e verificado no servidor (Supabase Auth MFA).
 */

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(text: string): Uint8Array {
  const clean = text.replace(/[\s=-]/g, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const c of clean) {
    const i = ALPHABET.indexOf(c);
    if (i < 0) throw new Error(`Carácter inválido no segredo: ${c}`);
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

/** Segredo novo de 160 bits, em base32. */
export function generateSecret(): string {
  return base32Encode(crypto.getRandomValues(new Uint8Array(20)));
}

/** Endereço otpauth:// que as aplicações de autenticação lêem do código QR. */
export function otpauthUrl(secret: string, account: string, issuer = "MIURA"): string {
  const label = encodeURIComponent(`${issuer}:${account}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

/** Código HOTP para um contador (RFC 4226). */
export async function hotp(secret: Uint8Array, counter: number, digits = 6): Promise<string> {
  const msg = new Uint8Array(8);
  let c = counter;
  for (let i = 7; i >= 0; i--) {
    msg[i] = c & 255;
    c = Math.floor(c / 256);
  }
  const key = await crypto.subtle.importKey("raw", secret as BufferSource, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const offset = mac[mac.length - 1] & 15;
  const bin = ((mac[offset] & 127) << 24) | (mac[offset + 1] << 16) | (mac[offset + 2] << 8) | mac[offset + 3];
  return String(bin % 10 ** digits).padStart(digits, "0");
}

/** Código TOTP no instante `unixSeconds` (passo de 30 s). */
export function totp(secretBase32: string, unixSeconds: number, digits = 6): Promise<string> {
  return hotp(base32Decode(secretBase32), Math.floor(unixSeconds / 30), digits);
}

/** Aceita o código do passo actual e de um passo antes ou depois (relógio desacertado). */
export async function verifyTotp(secretBase32: string, code: string, unixSeconds: number, window = 1): Promise<boolean> {
  const clean = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean)) return false;
  for (let w = -window; w <= window; w++) {
    if ((await totp(secretBase32, unixSeconds + w * 30)) === clean) return true;
  }
  return false;
}

/** Códigos de recuperação de uso único (formato XXXX-XXXX). */
export function generateRecoveryCodes(n = 8): string[] {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: n }, () => {
    const b = crypto.getRandomValues(new Uint8Array(8));
    const s = [...b].map((x) => chars[x % chars.length]).join("");
    return `${s.slice(0, 4)}-${s.slice(4)}`;
  });
}
