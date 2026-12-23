import {
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("server-only", () => ({}));

import {
  hashPassword,
  verifyPassword,
} from "@/lib/auth/password";

const password = "Test-Password-123!";

describe("password security", () => {
  let passwordHash: string;

  beforeAll(async () => {
    passwordHash = await hashPassword(password);
  }, 15000);

  it("does not store the original password", () => {
    expect(passwordHash).not.toBe(password);
  });

  it("uses bcrypt with 12 rounds", () => {
    expect(passwordHash).toMatch(/^\$2[aby]\$12\$/);
  });

  it("accepts the correct password", async () => {
    expect(
      await verifyPassword(password, passwordHash)
    ).toBe(true);
  }, 15000);

  it("rejects an incorrect password", async () => {
    expect(
      await verifyPassword("Wrong-password", passwordHash)
    ).toBe(false);
  }, 15000);

  it("generates different hashes for the same password", async () => {
    const anotherHash = await hashPassword(password);

    expect(anotherHash).not.toBe(passwordHash);
  }, 15000);

  it("rejects passwords longer than 72 bytes", async () => {
    await expect(
      hashPassword("a".repeat(73))
    ).rejects.toThrow("Password is too long.");
  });

  it("checks byte length instead of character count", async () => {
    await expect(
      hashPassword("å".repeat(37))
    ).rejects.toThrow("Password is too long.");
  });

  it("rejects verification of oversized passwords", async () => {
    expect(
      await verifyPassword(
        "a".repeat(73),
        passwordHash
      )
    ).toBe(false);
  });
});