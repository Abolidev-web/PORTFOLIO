import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>;

const PARAMS = { N: 16_384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const KEY_LENGTH = 64;

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, KEY_LENGTH, PARAMS);
  return `scrypt$${PARAMS.N}$${PARAMS.r}$${PARAMS.p}$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

export async function verifyPassword(password: string, encoded: string) {
  const parts = encoded.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, nText, rText, pText, saltText, hashText] = parts;
  const N = Number(nText);
  const r = Number(rText);
  const p = Number(pText);
  if (N !== PARAMS.N || r !== PARAMS.r || p !== PARAMS.p) return false;
  try {
    // Node's base64url decoder is lenient about non-canonical trailing bits; enforce exact round-trip encoding.
    const salt = Buffer.from(saltText, "base64url");
    const expected = Buffer.from(hashText, "base64url");
    if (salt.length !== 16 || salt.toString("base64url") !== saltText) return false;
    if (expected.length !== KEY_LENGTH || expected.toString("base64url") !== hashText) return false;
    const actual = await scrypt(password, salt, KEY_LENGTH, PARAMS);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function validateAdminPassword(password: string) {
  return password.length >= 12 && password.length <= 128 && /[a-zA-Z]/.test(password) && /\d/.test(password);
}
