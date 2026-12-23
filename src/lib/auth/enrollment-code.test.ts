import { describe, expect, it } from "vitest";

import {
  ENROLLMENT_CODE_TTL,
  normalizeEnrollmentCode,
  isEnrollmentCode,
  hashEnrollmentCode,
  verifyEnrollmentCode,
  generateEnrollmentCode,
} from "@/lib/auth/enrollment-code";

const rawCode =
  "0123456789ABCDEF0123456789ABCDEF";

const formattedCode =
  "0123-4567-89AB-CDEF-0123-4567-89AB-CDEF";

describe("enrollment codes", () => {
  it("normalizes codes correctly", () => {
    expect(
      normalizeEnrollmentCode(
        formattedCode.toLowerCase()
      )
    ).toBe(rawCode);
  });

  it("accepts valid enrollment codes", () => {
    expect(isEnrollmentCode(rawCode)).toBe(true);
  });

  it.each([
    "",
    "123456",
    "invalid",
    "G".repeat(32),
  ])("rejects invalid code: %s", (code) => {
    expect(isEnrollmentCode(code)).toBe(false);
  });

  it("produces a SHA-256 hash", () => {
    expect(hashEnrollmentCode(rawCode))
      .toMatch(/^[a-f0-9]{64}$/);
  });

  it("rejects hashing invalid codes", () => {
    expect(() => hashEnrollmentCode("invalid"))
      .toThrow();
  });

  it("verifies the correct enrollment code", () => {
    expect(
      verifyEnrollmentCode(
        formattedCode,
        hashEnrollmentCode(rawCode)
      )
    ).toBe(true);
  });

  it("rejects an incorrect enrollment code", () => {
    expect(
      verifyEnrollmentCode(
        "A".repeat(32),
        hashEnrollmentCode(rawCode)
      )
    ).toBe(false);
  });

  it("rejects malformed hashes", () => {
    expect(
      verifyEnrollmentCode(rawCode, "invalid")
    ).toBe(false);
  });

  it("generates a valid enrollment code", () => {
    const result = generateEnrollmentCode();

    expect(isEnrollmentCode(result.code)).toBe(true);

    expect(result.codeHash).toBe(
      hashEnrollmentCode(result.code)
    );
  });

  it("sets a 24-hour expiration time", () => {
    const before = Date.now();

    const result = generateEnrollmentCode();

    const after = Date.now();

    expect(ENROLLMENT_CODE_TTL)
      .toBe(24 * 60 * 60 * 1000);

    expect(result.expiresAt.getTime())
      .toBeGreaterThanOrEqual(
        before + ENROLLMENT_CODE_TTL
      );

    expect(result.expiresAt.getTime())
      .toBeLessThanOrEqual(
        after + ENROLLMENT_CODE_TTL
      );
  });
});