import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/config/site", () => ({
  siteConfig: {
    url: "https://example.com",
  },
}));

import { verifyTurnstile } from "./turnstile";

const fetchMock = vi.fn();

describe("verifyTurnstile", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("FORM_SECURITY_MODE", "production");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "mock-secret");

    vi.stubGlobal("fetch", fetchMock);

    fetchMock.mockResolvedValue(
      Response.json({
        success: true,
        hostname: "example.com",
        action: "contact",
      })
    );
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(["contact", "fault-report"] as const)(
    "accepts a valid %s token",
    async (action) => {
      fetchMock.mockResolvedValue(
        Response.json({
          success: true,
          hostname: "example.com",
          action,
        })
      );

      expect(
        await verifyTurnstile("valid-token", action)
      ).toBe(true);
    }
  );

  it("rejects a missing secret", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");

    expect(
      await verifyTurnstile("token", "contact")
    ).toBe(false);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an empty token", async () => {
    expect(
      await verifyTurnstile("", "contact")
    ).toBe(false);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an oversized token", async () => {
    expect(
      await verifyTurnstile("a".repeat(2049), "contact")
    ).toBe(false);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects the test secret in production", async () => {
    vi.stubEnv(
      "TURNSTILE_SECRET_KEY",
      "1x0000000000000000000000000000000AA"
    );

    expect(
      await verifyTurnstile("token", "contact")
    ).toBe(false);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects development security mode in production", async () => {
    vi.stubEnv("FORM_SECURITY_MODE", "development");

    expect(
      await verifyTurnstile("token", "contact")
    ).toBe(false);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects unsuccessful verification", async () => {
    fetchMock.mockResolvedValue(
      Response.json({
        success: false,
      })
    );

    expect(
      await verifyTurnstile("invalid-token", "contact")
    ).toBe(false);
  });

  it("rejects an unexpected hostname", async () => {
    fetchMock.mockResolvedValue(
      Response.json({
        success: true,
        hostname: "another-domain.com",
        action: "contact",
      })
    );

    expect(
      await verifyTurnstile("token", "contact")
    ).toBe(false);
  });

  it("rejects an unexpected action", async () => {
    fetchMock.mockResolvedValue(
      Response.json({
        success: true,
        hostname: "example.com",
        action: "fault-report",
      })
    );

    expect(
      await verifyTurnstile("token", "contact")
    ).toBe(false);
  });

  it("rejects an unsuccessful HTTP response", async () => {
    fetchMock.mockResolvedValue(
      new Response(null, { status: 503 })
    );

    expect(
      await verifyTurnstile("token", "contact")
    ).toBe(false);
  });

  it("handles network errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    fetchMock.mockRejectedValue(
      new Error("Network error")
    );

    expect(
      await verifyTurnstile("token", "contact")
    ).toBe(false);
  });

  it("handles invalid JSON responses", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    fetchMock.mockResolvedValue(
      new Response("Invalid JSON")
    );

    expect(
      await verifyTurnstile("token", "contact")
    ).toBe(false);
  });

  it("accepts successful verification in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("FORM_SECURITY_MODE", "development");

    fetchMock.mockResolvedValue(
      Response.json({
        success: true,
      })
    );

    expect(
      await verifyTurnstile("token", "contact")
    ).toBe(true);
  });
});