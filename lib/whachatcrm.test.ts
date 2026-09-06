import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import {
  WHACHAT_APP_ORIGIN,
  WHACHAT_WIDGET_ID,
  whachatWidgetFrameUrl,
} from "@/lib/whachatcrm";

const UUID_RE =
  /[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i;
const LEGACY_RAW_USER_ID = [
  "51f64011",
  "eb3a-48a4-bb10",
  "031abd3c0cdc",
].join("-");
const SKIP_DIRS = new Set([
  ".git",
  ".next",
  "node_modules",
  "dist",
  "coverage",
]);
const SCAN_EXTS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".css",
  ".html",
]);

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, acc);
      continue;
    }
    if (SCAN_EXTS.has(extname(name))) acc.push(full);
  }
  return acc;
}

describe("WhachatCRM custom launcher embed", () => {
  it("uses an opaque wgt_ public widget id, not a raw UUID", () => {
    expect(WHACHAT_WIDGET_ID.startsWith("wgt_")).toBe(true);
    expect(UUID_RE.test(WHACHAT_WIDGET_ID)).toBe(false);
    expect(WHACHAT_WIDGET_ID).not.toBe(LEGACY_RAW_USER_ID);
  });

  it("builds /widget-frame/<wgt_public_id> with the parent page URL", () => {
    const pageUrl = "https://affordablepompano.com/";
    const url = new URL(whachatWidgetFrameUrl(pageUrl));

    expect(url.origin).toBe(WHACHAT_APP_ORIGIN);
    expect(url.pathname).toBe(`/widget-frame/${WHACHAT_WIDGET_ID}`);
    expect(url.pathname.startsWith("/widget-frame/wgt_")).toBe(true);
    expect(url.searchParams.get("parentUrl")).toBe(pageUrl);
    expect(url.href).not.toContain(LEGACY_RAW_USER_ID);
    expect(UUID_RE.test(url.pathname)).toBe(false);
  });

  it("does not keep the old raw users.id UUID anywhere in the project", () => {
    const root = process.cwd();
    const hits: string[] = [];
    for (const file of walk(root)) {
      const text = readFileSync(file, "utf8");
      if (text.includes(LEGACY_RAW_USER_ID)) {
        hits.push(relative(root, file).replaceAll("\\", "/"));
      }
    }
    expect(hits).toEqual([]);
  });
});
