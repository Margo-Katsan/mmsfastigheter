import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("./turnstile", () => ({
  verifyTurnstile: vi.fn(),
}));

vi.mock("./rate-limit", () => ({
  checkRateLimit: vi.fn(),
}));

import { protectForm } from "./protect-form";
import { verifyTurnstile } from "./turnstile";
import { checkRateLimit } from "./rate-limit";

const email = "test@example.com";

function createForm(token?: string) {
  const formData = new FormData();

  if (token !== undefined) {
    formData.set("turnstileToken", token);
  }

  return formData;
}

describe("protectForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(verifyTurnstile).mockResolvedValue(true);
    vi.mocked(checkRateLimit).mockResolvedValue(true);
  });

  it("rejects a filled honeypot", async () => {
    const formData = createForm("test-token");

    formData.set("website", "spam.example.com");

    const result = await protectForm({
      formData,
      type: "contact",
      email,
    });

    expect(result.success).toBe(false);
    expect(verifyTurnstile).not.toHaveBeenCalled();
    expect(checkRateLimit).not.toHaveBeenCalled();
  });

  it.each([undefined, ""])(
    "rejects a missing or empty Turnstile token",
    async (token) => {
      const result = await protectForm({
        formData: createForm(token),
        type: "contact",
        email,
      });

      expect(result.success).toBe(false);
      expect(verifyTurnstile).not.toHaveBeenCalled();
      expect(checkRateLimit).not.toHaveBeenCalled();
    }
  );

  it("rejects an invalid Turnstile token", async () => {
    vi.mocked(verifyTurnstile).mockResolvedValue(false);

    const result = await protectForm({
      formData: createForm("invalid-token"),
      type: "contact",
      email,
    });

    expect(result.success).toBe(false);
    expect(checkRateLimit).not.toHaveBeenCalled();
  });

  it("rejects requests exceeding the rate limit", async () => {
    vi.mocked(checkRateLimit).mockResolvedValue(false);

    const result = await protectForm({
      formData: createForm("test-token"),
      type: "contact",
      email,
    });

    expect(result.success).toBe(false);
    expect(checkRateLimit).toHaveBeenCalledWith(
      "contact",
      email
    );
  });

  it.each(["contact", "fault-report"] as const)(
    "accepts a valid %s submission",
    async (type) => {
      const result = await protectForm({
        formData: createForm("valid-token"),
        type,
        email,
      });

      expect(result).toEqual({ success: true });

      expect(verifyTurnstile).toHaveBeenCalledWith(
        "valid-token",
        type
      );

      expect(checkRateLimit).toHaveBeenCalledWith(
        type,
        email
      );
    }
  );
});