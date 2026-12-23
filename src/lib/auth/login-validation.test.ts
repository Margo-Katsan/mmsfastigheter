import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  credentialsSchema,
  twoFactorLoginSchema,
  loginSchema,
} from "@/lib/auth/login-validation";

const validCredentials = {
  email: "admin@example.com",
  password: "Test-Password-123!",
};

const recoveryCode =
  "0123456789ABCDEF0123456789ABCDEF";

describe("credentialsSchema", () => {
  it("accepts valid credentials", () => {
    expect(
      credentialsSchema.safeParse(validCredentials)
        .success
    ).toBe(true);
  });

  it("rejects invalid email addresses", () => {
    expect(
      credentialsSchema.safeParse({
        ...validCredentials,
        email: "invalid",
      }).success
    ).toBe(false);
  });

  it("rejects empty passwords", () => {
    expect(
      credentialsSchema.safeParse({
        ...validCredentials,
        password: "",
      }).success
    ).toBe(false);
  });

  it("rejects excessively long passwords", () => {
    expect(
      credentialsSchema.safeParse({
        ...validCredentials,
        password: "a".repeat(129),
      }).success
    ).toBe(false);
  });
});

describe("twoFactorLoginSchema", () => {
  it("accepts six-digit TOTP codes", () => {
    expect(
      twoFactorLoginSchema.safeParse({
        ...validCredentials,
        code: "012345",
      }).success
    ).toBe(true);
  });

  it.each([
    "",
    "12345",
    "1234567",
    "abcdef",
    "12-345",
  ])("rejects invalid TOTP code: %s", (code) => {
    expect(
      twoFactorLoginSchema.safeParse({
        ...validCredentials,
        code,
      }).success
    ).toBe(false);
  });
});

describe("loginSchema", () => {
  it("uses TOTP as the default login method", () => {
    const result = loginSchema.parse({
      ...validCredentials,
      code: "123456",
    });

    expect(result.method).toBe("totp");
  });

  it("normalizes email addresses", () => {
    const result = loginSchema.parse({
      ...validCredentials,
      email: "  ADMIN@EXAMPLE.COM  ",
      code: "123456",
    });

    expect(result.email).toBe("admin@example.com");
  });

  it("preserves password whitespace", () => {
    const result = loginSchema.parse({
      ...validCredentials,
      password: " password ",
      code: "123456",
    });

    expect(result.password).toBe(" password ");
  });

  it("accepts recovery code authentication", () => {
    expect(
      loginSchema.safeParse({
        ...validCredentials,
        method: "recovery",
        code: recoveryCode,
      }).success
    ).toBe(true);
  });

  it("normalizes formatted recovery codes", () => {
    const result = loginSchema.parse({
      ...validCredentials,
      method: "recovery",
      code: "0123-4567-89ab-cdef-0123-4567-89ab-cdef",
    });

    expect(result.code).toBe(recoveryCode);
  });

  it("rejects invalid recovery codes", () => {
    expect(
      loginSchema.safeParse({
        ...validCredentials,
        method: "recovery",
        code: "123456",
      }).success
    ).toBe(false);
  });

  it("rejects recovery codes in TOTP mode", () => {
    expect(
      loginSchema.safeParse({
        ...validCredentials,
        method: "totp",
        code: recoveryCode,
      }).success
    ).toBe(false);
  });

  it("rejects unknown authentication methods", () => {
    expect(
      loginSchema.safeParse({
        ...validCredentials,
        method: "unknown",
        code: "123456",
      }).success
    ).toBe(false);
  });

  it("requires an authentication code", () => {
    expect(
      loginSchema.safeParse(validCredentials).success
    ).toBe(false);
  });
});