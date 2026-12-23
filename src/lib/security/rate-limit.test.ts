import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { createHash } from "node:crypto";

const { limitMock } = vi.hoisted(() => ({
  limitMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));

vi.mock("@upstash/redis", () => ({
  Redis: {
    fromEnv: vi.fn(() => ({})),
  },
}));

vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static slidingWindow = vi.fn();

    limit = limitMock;
  },
}));

describe("checkRateLimit", () => {
  const email = "test@example.com";

  beforeEach(() => {
    vi.resetModules();
    vi.resetAllMocks();

    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("FORM_SECURITY_MODE", "production");

    vi.stubEnv(
      "UPSTASH_REDIS_REST_URL",
      "https://redis.example.com"
    );

    vi.stubEnv(
      "UPSTASH_REDIS_REST_TOKEN",
      "mock-token"
    );

    limitMock.mockResolvedValue({
      success: true,
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it.each(["contact", "fault-report"] as const)(
    "allows valid %s requests",
    async (type) => {
      const { checkRateLimit } = await import("./rate-limit");

      expect(
        await checkRateLimit(type, email)
      ).toBe(true);

      expect(limitMock).toHaveBeenCalledTimes(2);
      expect(limitMock).toHaveBeenLastCalledWith("all");
    }
  );

  it("normalizes and hashes the email", async () => {
    const { checkRateLimit } = await import("./rate-limit");

    await checkRateLimit(
      "contact",
      " TEST@EXAMPLE.COM "
    );

    const expectedHash = createHash("sha256")
      .update(email)
      .digest("hex");

    expect(limitMock).toHaveBeenNthCalledWith(
      1,
      expectedHash
    );
  });

  it("rejects requests exceeding the individual limit", async () => {
    limitMock.mockResolvedValueOnce({
      success: false,
    });

    const { checkRateLimit } = await import("./rate-limit");

    expect(
      await checkRateLimit("contact", email)
    ).toBe(false);

    expect(limitMock).toHaveBeenCalledTimes(1);
  });

  it("rejects individual limiter timeouts", async () => {
    limitMock.mockResolvedValueOnce({
      success: true,
      reason: "timeout",
    });

    const { checkRateLimit } = await import("./rate-limit");

    expect(
      await checkRateLimit("contact", email)
    ).toBe(false);

    expect(limitMock).toHaveBeenCalledTimes(1);
  });

  it("rejects requests exceeding the global limit", async () => {
    limitMock
      .mockResolvedValueOnce({ success: true })
      .mockResolvedValueOnce({ success: false });

    const { checkRateLimit } = await import("./rate-limit");

    expect(
      await checkRateLimit("contact", email)
    ).toBe(false);
  });

  it("rejects global limiter timeouts", async () => {
    limitMock
      .mockResolvedValueOnce({ success: true })
      .mockResolvedValueOnce({
        success: true,
        reason: "timeout",
      });

    const { checkRateLimit } = await import("./rate-limit");

    expect(
      await checkRateLimit("contact", email)
    ).toBe(false);
  });

  it("handles Redis errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    limitMock.mockRejectedValue(
      new Error("Redis unavailable")
    );

    const { checkRateLimit } = await import("./rate-limit");

    expect(
      await checkRateLimit("contact", email)
    ).toBe(false);
  });

  it("rejects requests without Redis in production", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const { checkRateLimit } = await import("./rate-limit");

    expect(
      await checkRateLimit("contact", email)
    ).toBe(false);

    expect(limitMock).not.toHaveBeenCalled();
  });

  it("allows development requests without Redis", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("FORM_SECURITY_MODE", "development");

    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const { checkRateLimit } = await import("./rate-limit");

    expect(
      await checkRateLimit("contact", email)
    ).toBe(true);

    expect(limitMock).not.toHaveBeenCalled();
  });

  it("requires explicit development security mode", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("FORM_SECURITY_MODE", "");

    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");

    const { checkRateLimit } = await import("./rate-limit");

    expect(
      await checkRateLimit("contact", email)
    ).toBe(false);
  });
});