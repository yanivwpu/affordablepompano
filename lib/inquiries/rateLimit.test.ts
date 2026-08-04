import { describe, expect, it } from "vitest";
import { checkInquiryRateLimit } from "@/lib/inquiries/rateLimit";

describe("rate limiting", () => {
  it("allows initial requests and eventually blocks", () => {
    const key = `test-${Date.now()}-${Math.random()}`;
    let blocked = false;
    for (let i = 0; i < 20; i += 1) {
      const result = checkInquiryRateLimit(key);
      if (!result.allowed) {
        blocked = true;
        break;
      }
    }
    expect(blocked).toBe(true);
  });
});
