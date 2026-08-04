import { describe, expect, it } from "vitest";
import {
  createAdminSessionToken,
  verifyAdminCredentials,
  verifyAdminSessionToken,
} from "@/lib/admin/credentials";

describe("admin auth helpers", () => {
  it("rejects when no password env is configured", () => {
    const prevHash = process.env.ADMIN_PASSWORD_HASH;
    const prevPass = process.env.ADMIN_PASSWORD;
    const prevEmail = process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_PASSWORD;
    delete process.env.ADMIN_EMAIL;
    expect(verifyAdminCredentials({ password: "anything" })).toBe(false);
    process.env.ADMIN_PASSWORD_HASH = prevHash;
    process.env.ADMIN_PASSWORD = prevPass;
    process.env.ADMIN_EMAIL = prevEmail;
  });

  it("compares plaintext ADMIN_PASSWORD when hash is absent", () => {
    const prevHash = process.env.ADMIN_PASSWORD_HASH;
    const prevPass = process.env.ADMIN_PASSWORD;
    const prevEmail = process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_EMAIL;
    process.env.ADMIN_PASSWORD = "secret-pass";
    expect(verifyAdminCredentials({ password: "secret-pass" })).toBe(true);
    expect(verifyAdminCredentials({ password: "wrong" })).toBe(false);
    process.env.ADMIN_PASSWORD_HASH = prevHash;
    process.env.ADMIN_PASSWORD = prevPass;
    process.env.ADMIN_EMAIL = prevEmail;
  });

  it("requires matching ADMIN_EMAIL when set", () => {
    const prevHash = process.env.ADMIN_PASSWORD_HASH;
    const prevPass = process.env.ADMIN_PASSWORD;
    const prevEmail = process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD_HASH;
    process.env.ADMIN_PASSWORD = "secret-pass";
    process.env.ADMIN_EMAIL = "admin@example.com";
    expect(
      verifyAdminCredentials({
        password: "secret-pass",
        email: "admin@example.com",
      }),
    ).toBe(true);
    expect(
      verifyAdminCredentials({
        password: "secret-pass",
        email: "other@example.com",
      }),
    ).toBe(false);
    process.env.ADMIN_PASSWORD_HASH = prevHash;
    process.env.ADMIN_PASSWORD = prevPass;
    process.env.ADMIN_EMAIL = prevEmail;
  });

  it("verifies signed session tokens when secret is set", () => {
    const prev = process.env.ADMIN_SESSION_SECRET;
    process.env.ADMIN_SESSION_SECRET = "test-secret-16chars";
    const token = createAdminSessionToken();
    expect(verifyAdminSessionToken(token)).toBe(true);
    expect(verifyAdminSessionToken("bad.token")).toBe(false);
    process.env.ADMIN_SESSION_SECRET = prev;
  });
});
