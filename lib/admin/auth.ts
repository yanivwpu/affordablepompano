import {
  createAdminSessionToken,
  verifyAdminCredentials,
  verifyAdminSessionToken,
} from "@/lib/admin/credentials";
import { cookies } from "next/headers";

const COOKIE_NAME = "ap_admin_session";
const MAX_AGE_SEC = 60 * 60 * 12;

export async function setAdminSessionCookie() {
  const jar = await cookies();
  jar.set(COOKIE_NAME, createAdminSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export async function clearAdminSessionCookie() {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const jar = await cookies();
    return verifyAdminSessionToken(jar.get(COOKIE_NAME)?.value);
  } catch {
    return false;
  }
}

/** @deprecated Prefer verifyAdminCredentials */
export function verifyAdminPassword(password: string): boolean {
  return verifyAdminCredentials({ password });
}

export {
  createAdminSessionToken,
  verifyAdminCredentials,
  verifyAdminSessionToken,
};
export { COOKIE_NAME };
