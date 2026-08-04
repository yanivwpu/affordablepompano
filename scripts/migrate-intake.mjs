import { config } from "dotenv";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local" });
config();

async function main() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    console.error("DATABASE_URL is required (set in .env.local or environment)");
    process.exit(1);
  }

  const migrationPath = join(
    process.cwd(),
    "db",
    "migrations",
    "001_business_intakes.sql",
  );
  const sqlText = readFileSync(migrationPath, "utf8");
  const sql = neon(url);

  // neon serverless executes one statement; split on semicolons carefully
  const statements = sqlText
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));

  for (const statement of statements) {
    await sql.query(statement.endsWith(";") ? statement : `${statement};`);
  }

  console.log("Migration 001_business_intakes applied successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
