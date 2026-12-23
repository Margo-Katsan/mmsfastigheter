import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  RECOVERY_CODE_COUNT,
  normalizeRecoveryCode,
  isRecoveryCode,
  formatRecoveryCode,
  hashRecoveryCode,
  generateRecoveryCode,
  generateRecoveryCodes,
  consumeRecoveryCode,
} from "@/lib/auth/recovery-codes";

const rawCode =
  "0123456789ABCDEF0123456789ABCDEF";

const formattedCode =
  "0123-4567-89AB-CDEF-0123-4567-89AB-CDEF";

describe("recovery codes", () => {
  it("normalizes lowercase codes and separators", () => {
    expect(
      normalizeRecoveryCode(
        "  " + formattedCode.toLowerCase() + "  "
      )
    ).toBe(rawCode);
  });

  it("accepts a valid raw recovery code", () => {
    expect(isRecoveryCode(rawCode)).toBe(true);
  });

  it("accepts a formatted recovery code", () => {
    expect(isRecoveryCode(formattedCode)).toBe(true);
  });

  it.each([
    "",
    "123456",
    "invalid-code",
    "G".repeat(32),
    "A".repeat(31),
    "A".repeat(33),
  ])("rejects invalid recovery code: %s", (code) => {
    expect(isRecoveryCode(code)).toBe(false);
  });

  it("formats a recovery code for display", () => {
    expect(formatRecoveryCode(rawCode))
      .toBe(formattedCode);
  });

  it("rejects formatting invalid codes", () => {
    expect(() => formatRecoveryCode("invalid"))
      .toThrow();
  });

  it("produces a SHA-256 hash", () => {
    expect(hashRecoveryCode(rawCode))
      .toMatch(/^[a-f0-9]{64}$/);
  });

  it("hashes equivalent code formats identically", () => {
    expect(hashRecoveryCode(rawCode)).toBe(
      hashRecoveryCode(formattedCode.toLowerCase())
    );
  });

  it("rejects hashing invalid codes", () => {
    expect(() => hashRecoveryCode("invalid"))
      .toThrow();
  });

  it("generates a valid recovery code and hash", () => {
    const generated = generateRecoveryCode();

    expect(isRecoveryCode(generated.code)).toBe(true);

    expect(generated.codeHash).toBe(
      hashRecoveryCode(generated.code)
    );
  });

  it("generates ten recovery codes", () => {
    expect(generateRecoveryCodes())
      .toHaveLength(RECOVERY_CODE_COUNT);

    expect(RECOVERY_CODE_COUNT).toBe(10);
  });

  it("generates unique recovery codes", () => {
    const codes = generateRecoveryCodes();

    expect(
      new Set(codes.map((item) => item.code)).size
    ).toBe(RECOVERY_CODE_COUNT);

    expect(
      new Set(codes.map((item) => item.codeHash)).size
    ).toBe(RECOVERY_CODE_COUNT);
  });
});

describe("consumeRecoveryCode", () => {
  function createTransactionMock(count: number) {
    const updateMany = vi.fn().mockResolvedValue({
      count,
    });

    const tx = {
      recoveryCode: {
        updateMany,
      },
    } as unknown as Parameters<
      typeof consumeRecoveryCode
    >[0];

    return { tx, updateMany };
  }

  it("consumes an unused recovery code", async () => {
    const { tx, updateMany } =
      createTransactionMock(1);

    const result = await consumeRecoveryCode(
      tx,
      "test-user",
      formattedCode
    );

    expect(result).toBe(true);

    expect(updateMany).toHaveBeenCalledWith({
      where: {
        userId: "test-user",
        codeHash: hashRecoveryCode(rawCode),
        usedAt: null,
      },
      data: {
        usedAt: expect.any(Date),
      },
    });
  });

  it("rejects an already used or unknown code", async () => {
    const { tx } = createTransactionMock(0);

    expect(
      await consumeRecoveryCode(
        tx,
        "test-user",
        formattedCode
      )
    ).toBe(false);
  });

  it("does not query the database for invalid codes", async () => {
    const { tx, updateMany } =
      createTransactionMock(0);

    expect(
      await consumeRecoveryCode(
        tx,
        "test-user",
        "invalid"
      )
    ).toBe(false);

    expect(updateMany).not.toHaveBeenCalled();
  });

  it("rejects unexpected multiple updated records", async () => {
    const { tx } = createTransactionMock(2);

    expect(
      await consumeRecoveryCode(
        tx,
        "test-user",
        formattedCode
      )
    ).toBe(false);
  });
});