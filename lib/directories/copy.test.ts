import { describe, expect, it } from "vitest";
import { fillDirectoryCopy } from "@/lib/directories/copy";
import { getDirectoryConfig } from "@/lib/directories";

function assertPlainJsonValue(value: unknown, path = "root"): void {
  if (value === null) return;
  const type = typeof value;
  if (type === "string" || type === "number" || type === "boolean") return;
  if (type === "function") {
    throw new Error(`Non-serializable function at ${path}`);
  }
  if (type !== "object") {
    throw new Error(`Non-serializable ${type} at ${path}`);
  }
  if (value instanceof Map || value instanceof Set || value instanceof Date) {
    throw new Error(`Non-plain object at ${path}`);
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertPlainJsonValue(item, `${path}[${index}]`));
    return;
  }
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    assertPlainJsonValue(child, `${path}.${key}`);
  }
}

describe("directory copy serialization", () => {
  it("keeps directory config free of functions", () => {
    const directory = getDirectoryConfig("affordable-pompano");
    expect(() => assertPlainJsonValue(directory)).not.toThrow();
    expect(() => JSON.stringify(directory)).not.toThrow();
  });

  it("fills brand and business placeholders", () => {
    expect(
      fillDirectoryCopy("Hello {brandName}", { brandName: "Affordable Pompano" }),
    ).toBe("Hello Affordable Pompano");
    expect(
      fillDirectoryCopy("[{brandName}] — {businessName}", {
        brandName: "Affordable Pompano",
        businessName: "Coastal Coffee",
      }),
    ).toBe("[Affordable Pompano] — Coastal Coffee");
  });

  it("exposes category leader acknowledgment as a plain string", () => {
    const directory = getDirectoryConfig("affordable-pompano");
    expect(typeof directory.copy.categoryLeaderAcknowledgmentText).toBe(
      "string",
    );
    expect(directory.copy.categoryLeaderAcknowledgmentText.length).toBeGreaterThan(
      10,
    );
  });
});
