import { describe, expect, it } from "vitest";

import { contactSchema } from "@/lib/validations/contact";

const validContact = {
  name: "Anna Andersson",
  email: "anna@example.com",
  phone: "+46 70 123 45 67",
  object: "property-1",
  message: "Jag är intresserad av fastigheten.",
  privacy: true,
};

describe("contactSchema", () => {
  it("accepts valid contact data", () => {
    expect(
      contactSchema.safeParse(validContact).success
    ).toBe(true);
  });

  it("accepts an empty optional phone number", () => {
    expect(
      contactSchema.safeParse({
        ...validContact,
        phone: "",
      }).success
    ).toBe(true);
  });

  it("accepts an empty optional property", () => {
    expect(
      contactSchema.safeParse({
        ...validContact,
        object: "",
      }).success
    ).toBe(true);
  });

  it("trims surrounding whitespace", () => {
    const result = contactSchema.parse({
      ...validContact,
      name: "  Anna Andersson  ",
      email: "  anna@example.com  ",
      message: "  Jag är intresserad av fastigheten.  ",
    });

    expect(result.name).toBe("Anna Andersson");
    expect(result.email).toBe("anna@example.com");
    expect(result.message).toBe(
      "Jag är intresserad av fastigheten."
    );
  });

  it.each([
    "",
    "A",
    "   ",
    "a".repeat(101),
  ])("rejects invalid name: %s", (name) => {
    expect(
      contactSchema.safeParse({
        ...validContact,
        name,
      }).success
    ).toBe(false);
  });

  it.each([
    "",
    "invalid-email",
    "anna@",
    "@example.com",
  ])("rejects invalid email: %s", (email) => {
    expect(
      contactSchema.safeParse({
        ...validContact,
        email,
      }).success
    ).toBe(false);
  });

  it.each([
    "abc",
    "123",
    "070-ABC-123",
    "1".repeat(31),
  ])("rejects invalid phone: %s", (phone) => {
    expect(
      contactSchema.safeParse({
        ...validContact,
        phone,
      }).success
    ).toBe(false);
  });

  it.each([
    "invalid object",
    "../property",
    "PROPERTY",
    "property--1",
  ])("rejects invalid object: %s", (object) => {
    expect(
      contactSchema.safeParse({
        ...validContact,
        object,
      }).success
    ).toBe(false);
  });

  it.each([
    "",
    "Short",
    "   ",
    "a".repeat(3001),
  ])("rejects invalid message", (message) => {
    expect(
      contactSchema.safeParse({
        ...validContact,
        message,
      }).success
    ).toBe(false);
  });

  it.each([10, 3000])(
    "accepts a message with %i characters",
    (length) => {
      expect(
        contactSchema.safeParse({
          ...validContact,
          message: "a".repeat(length),
        }).success
      ).toBe(true);
    }
  );

  it("requires privacy consent", () => {
    expect(
      contactSchema.safeParse({
        ...validContact,
        privacy: false,
      }).success
    ).toBe(false);
  });

  it("rejects missing required fields", () => {
    expect(
      contactSchema.safeParse({}).success
    ).toBe(false);
  });
});