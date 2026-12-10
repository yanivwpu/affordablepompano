import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/inquiries/route";
import { checkInquiryRateLimit } from "./rateLimit";
import { INQUIRY_ERROR_MESSAGE, INQUIRY_SUCCESS_MESSAGE } from "./types";

const { send } = vi.hoisted(() => ({ send: vi.fn() }));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

vi.mock("./rateLimit", () => ({ checkInquiryRateLimit: vi.fn() }));

const name = "Synthetic Private Name";
const email = "private-submitter@example.invalid";
const message = "Synthetic private inquiry text";
const address = "https://example.invalid/contact";
const providerText = `Provider included ${name} ${email} ${message}`;

function submit(payload: Record<string, unknown>) {
  return POST(new Request("https://example.invalid/api/inquiries", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, email, pageUrl: address, ...payload }),
  }));
}

const contact = { type: "contact", subject: "Advertising / Sponsorship", message };

describe("inquiry failure logging", () => {
  beforeEach(() => {
    send.mockReset().mockResolvedValue({ data: { id: "synthetic-delivery" }, error: null });
    vi.mocked(checkInquiryRateLimit).mockReset().mockReturnValue({ allowed: true });
    vi.stubEnv("RESEND_API_KEY", "synthetic-test-key");
    vi.stubEnv("CONTACT_FROM_EMAIL", "Example Site <forms@example.invalid>");
    vi.stubEnv("CONTACT_RECIPIENT_EMAIL", "owner@example.invalid");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it.each([
    [contact, "Contact Form — Advertising / Sponsorship — " + name],
    [{ type: "advertise", businessName: "Example Company", package: "featured-business", message }, "Listing Inquiry — Example Company"],
    [{ type: "homes-lead", leadType: "Buying", details: message }, "Homes Inquiry — Buying — " + name],
  ])("preserves delivery fields and successful form response for %o", async (payload, subject) => {
    const response = await submit(payload);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, message: INQUIRY_SUCCESS_MESSAGE });
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      from: "Example Site <forms@example.invalid>",
      to: ["owner@example.invalid"],
      replyTo: email,
      subject,
      text: expect.stringContaining(message),
      html: expect.stringContaining(message),
    }));
    expect(console.error).not.toHaveBeenCalled();
  });

  it.each([
    ["provider_rejected", () => send.mockResolvedValueOnce({ error: { message: providerText, extra: { email } } })],
    ["provider_exception", () => send.mockRejectedValueOnce(new Error(providerText))],
    ["missing_configuration", () => vi.stubEnv("RESEND_API_KEY", "")],
  ])("logs only the safe %s category and form type", async (category, fail) => {
    fail();
    const response = await submit(contact);
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false, error: INQUIRY_ERROR_MESSAGE });
    expect(console.error).toHaveBeenCalledExactlyOnceWith("[inquiries] send failed", {
      formType: "contact",
      category,
    });
    expect(send).toHaveBeenCalledTimes(category === "missing_configuration" ? 0 : 1);
  });

  it("does not print exceptions from the request-level fallback", async () => {
    vi.mocked(checkInquiryRateLimit).mockImplementationOnce(() => { throw new Error(providerText); });
    const response = await submit(contact);
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ ok: false, error: INQUIRY_ERROR_MESSAGE });
    expect(console.error).toHaveBeenCalledExactlyOnceWith("[inquiries] unexpected error", {
      category: "unexpected_request_failure",
    });
    expect(send).not.toHaveBeenCalled();
  });
});
