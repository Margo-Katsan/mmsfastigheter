import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("server-only", () => ({}));

import {
  encryptSecret,
  decryptSecret,
} from "@/lib/auth/encryption";

const testKey = Buffer.alloc(32, 1).toString("base64");

describe("two-factor encryption", () => {
  beforeEach(() => {
    vi.stubEnv("TWO_FACTOR_ENCRYPTION_KEY", testKey);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("encrypts and decrypts a secret", () => {
    const secret = "TEST-TWO-FACTOR-SECRET";

    const encrypted = encryptSecret(secret);

    expect(encrypted).not.toBe(secret);
    expect(decryptSecret(encrypted)).toBe(secret);
  });

  it("produces different ciphertext for the same secret", () => {
    const secret = "TEST-SECRET";

    expect(encryptSecret(secret)).not.toBe(
      encryptSecret(secret)
    );
  });

  it("rejects malformed encrypted data", () => {
    expect(() => decryptSecret("invalid")).toThrow();
  });

  it("rejects modified ciphertext", () => {
    const encrypted = encryptSecret("TEST-SECRET");

    const [iv, authTag, ciphertext] =
      encrypted.split(".");

    const bytes = Buffer.from(ciphertext, "base64");

    bytes[0] ^= 1;

    const modified = [
      iv,
      authTag,
      bytes.toString("base64"),
    ].join(".");

    expect(() => decryptSecret(modified)).toThrow();
  });

  it("rejects decryption with a different key", () => {
    const encrypted = encryptSecret("TEST-SECRET");

    vi.stubEnv(
      "TWO_FACTOR_ENCRYPTION_KEY",
      Buffer.alloc(32, 2).toString("base64")
    );

    expect(() => decryptSecret(encrypted)).toThrow();
  });

  it("rejects a missing encryption key", () => {
    vi.stubEnv("TWO_FACTOR_ENCRYPTION_KEY", undefined);

    expect(() => encryptSecret("TEST")).toThrow(
      "TWO_FACTOR_ENCRYPTION_KEY is missing."
    );
  });

  it("rejects an invalid encryption key length", () => {
    vi.stubEnv(
      "TWO_FACTOR_ENCRYPTION_KEY",
      Buffer.alloc(16).toString("base64")
    );

    expect(() => encryptSecret("TEST")).toThrow(
      "Invalid encryption key length."
    );
  });
});