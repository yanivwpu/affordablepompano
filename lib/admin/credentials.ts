import { compareSync } from "bcryptjs";
import { createHmac, timingSafeEqual } from "node:crypto";

const MAX_AGE_SEC = 60 * 60 * 12;

export function getAdminSessionMaxAgeSec() {
  return MAX_AGE_SEC;
}

function requireSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error("ADMIN_SESSION_SECRET must be set (min 16 chars)");
  }
  return secret;
}

function sign(value: string): string {
  return createHmac("sha256", requireSecret()).update(value).digest("hex");
}

export function createAdminSessionToken(): string {
  const issuedAt = Date.now().toString();
  return `${issuedAt}.${sign(issuedAt)}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [issuedAt, signature] = token.split(".");
  if (!issuedAt || !signature) return false;
  const issued = Number(issuedAt);
  if (!Number.isFinite(issued)) return false;
  if (Date.now() - issued > MAX_AGE_SEC * 1000) return false;
  const expected = sign(issuedAt);
  try {
    return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

function verifyPlainPassword(password: string, expected: string): boolean {
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    timingSafeEqual(a, Buffer.alloc(a.length));
    return false;
  }
  return timingSafeEqual(a, b);
}

/**
 * Prefer ADMIN_PASSWORD_HASH (bcrypt). Falls back to ADMIN_PASSWORD for local dev.
 * Optional ADMIN_EMAIL can be checked when provided in the login payload.
 */
export function verifyAdminCredentials(options: {
  password: string;
  email?: string;
}): boolean {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (expectedEmail) {
    const provided = options.email?.trim().toLowerCase() ?? "";
    if (provided !== expectedEmail) return false;
  }

  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (hash) {
    try {
      return compareSync(options.password, hash);
    } catch {
      return false;
    }
  }

  const plain = process.env.ADMIN_PASSWORD?.trim();
  if (!plain) return false;
  return verifyPlainPassword(options.password, plain);
}
