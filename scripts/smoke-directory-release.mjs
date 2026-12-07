import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const port = process.env.DIRECTORY_SMOKE_PORT ?? "3127";
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [
  "node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port,
], { stdio: "inherit" });

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server.exitCode !== null) break;
    try {
      const response = await fetch(`${base}/businesses`);
      if (response.ok) return response.text();
    } catch {
      // The production server can take a moment to bind its socket.
    }
    await delay(150);
  }
  throw new Error("Production directory did not become available.");
}

try {
  const directory = await waitForServer();
  const [contractors, legacy, draft, admin, sitemap] = await Promise.all([
    fetch(`${base}/businesses/categories/contractors`),
    fetch(`${base}/businesses/affordable-pompano`),
    fetch(`${base}/businesses/innovative-modern-designs`),
    fetch(`${base}/admin/directory-profiles?slug=innovative-modern-designs`, { redirect: "manual" }),
    fetch(`${base}/sitemap.xml`),
  ]);
  assert(directory.includes("Featured Local Businesses") && directory.includes("Affordable Pompano"));
  assert(!directory.includes("Innovative Modern Designs"));
  assert.equal(contractors.status, 200);
  assert.equal(legacy.status, 200);
  const category = await contractors.text();
  assert(category.includes("General Contractors") && category.includes("Kitchen Remodeling"));
  assert(!category.includes("Innovative Modern Designs"));
  assert.equal(draft.status, 404, "Unpublished profile must return 404");
  assert.equal(admin.status, 307);
  assert.equal(admin.headers.get("location"), "/admin/login");
  assert.equal(sitemap.status, 200);
  const xml = await sitemap.text();
  assert(xml.includes("/businesses/categories/contractors") && !xml.includes("/businesses/innovative-modern-designs"));
  console.log("Directory, category, legacy profile, sitemap, and draft access checks passed.");
} finally {
  server.kill();
}
