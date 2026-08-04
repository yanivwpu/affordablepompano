import { neon } from "@neondatabase/serverless";

export function getSql() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("Missing environment variable: DATABASE_URL");
  }
  return neon(url);
}

export type SqlClient = ReturnType<typeof getSql>;
