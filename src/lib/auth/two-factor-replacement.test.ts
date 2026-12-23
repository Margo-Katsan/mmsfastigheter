import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  TWO_FACTOR_REPLACEMENT_TTL,
  createReplacementToken,
  hashReplacementToken,
  isReplacementToken,
  getReplacementExpiration,
  clearPendingTwoFactor,
} from "@/lib/auth/two-factor-replacement";

describe("two-factor replacement", () => {
  it("generates a valid replacement token", () => {
    const token = createReplacementToken();

    expect(token).toMatch(/^[a-f0-9]{64}$/);

    expect(isReplacementToken(token)).toBe(true);
  });

  it("generates unique tokens", () => {
    expect(createReplacementToken()).not.toBe(
      createReplacementToken()
    );
  });

  it.each([
    "",
    "invalid",
    "a".repeat(63),
    "a".repeat(65),
    "g".repeat(64),
  ])("rejects invalid replacement token: %s", (token) => {
    expect(isReplacementToken(token)).toBe(false);
  });

  it("produces a SHA-256 token hash", () => {
    const token = createReplacementToken();

    const hash = hashReplacementToken(token);

    expect(hash).toMatch(/^[a-f0-9]{64}$/);

    expect(hash).not.toBe(token);
  });

  it("hashes the same token consistently", () => {
    const token = createReplacementToken();

    expect(hashReplacementToken(token)).toBe(
      hashReplacementToken(token)
    );
  });

  it("sets a ten-minute expiration time", () => {
    const before = Date.now();

    const expiration = getReplacementExpiration();

    const after = Date.now();

    expect(TWO_FACTOR_REPLACEMENT_TTL)
      .toBe(10 * 60 * 1000);

    expect(expiration.getTime())
      .toBeGreaterThanOrEqual(
        before + TWO_FACTOR_REPLACEMENT_TTL
      );

    expect(expiration.getTime())
      .toBeLessThanOrEqual(
        after + TWO_FACTOR_REPLACEMENT_TTL
      );
  });

  it("clears all pending two-factor fields", () => {
    expect(clearPendingTwoFactor()).toEqual({
      twoFactorPendingSecret: null,
      twoFactorPendingExpiresAt: null,
      twoFactorPendingTokenHash: null,
      twoFactorPendingSessionVersion: null,
    });
  });
});