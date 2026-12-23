import { describe, expect, it } from "vitest";

import {
  faultReportSchema,
} from "@/lib/validations/fault-report";

import {
  faultCategories,
} from "@/data/fault-report";

const validReport = {
  name: "Anna Andersson",
  email: "anna@example.com",
  phone: "+46 70 123 45 67",
  address: "Testgatan 10, Ystad",
  unit: "1201",
  category: "water",
  serialNumber: "",
  subject: "Vattenläcka",
  description: "Det läcker vatten under diskbänken.",
  privacy: true,
};

describe("faultReportSchema", () => {
  it("accepts valid fault report data", () => {
    expect(
      faultReportSchema.safeParse(validReport).success
    ).toBe(true);
  });

  it("accepts empty optional fields", () => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        unit: "",
        serialNumber: "",
      }).success
    ).toBe(true);
  });

  it("trims surrounding whitespace", () => {
    const result = faultReportSchema.parse({
      ...validReport,
      name: "  Anna Andersson  ",
      address: "  Testgatan 10, Ystad  ",
      subject: "  Vattenläcka  ",
    });

    expect(result.name).toBe("Anna Andersson");
    expect(result.address).toBe("Testgatan 10, Ystad");
    expect(result.subject).toBe("Vattenläcka");
  });

  it.each([
    "",
    "A",
    "   ",
    "a".repeat(101),
  ])("rejects invalid name: %s", (name) => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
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
      faultReportSchema.safeParse({
        ...validReport,
        email,
      }).success
    ).toBe(false);
  });

  it.each([
    "",
    "123",
    "abc123",
    "+++++",
    "12-34",
    "1".repeat(31),
  ])("rejects invalid phone: %s", (phone) => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        phone,
      }).success
    ).toBe(false);
  });

  it.each([
    "",
    "1234",
    "   ",
    "a".repeat(201),
  ])("rejects invalid address", (address) => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        address,
      }).success
    ).toBe(false);
  });

  it("rejects an excessively long unit number", () => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        unit: "a".repeat(51),
      }).success
    ).toBe(false);
  });

  it("rejects an excessively long serial number", () => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        serialNumber: "a".repeat(101),
      }).success
    ).toBe(false);
  });

  it.each([
    "",
    "invalid",
    "unknown-category",
  ])("rejects invalid category: %s", (category) => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        category,
      }).success
    ).toBe(false);
  });

  it.each(
    faultCategories.filter(
      (category) => category.value !== ""
    )
  )("accepts category $value", ({ value }) => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        category: value,
      }).success
    ).toBe(true);
  });

  it.each([
    "",
    "AB",
    "a".repeat(151),
  ])("rejects invalid subject", (subject) => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        subject,
      }).success
    ).toBe(false);
  });

  it.each([
    "",
    "Short",
    "   ",
    "a".repeat(5001),
  ])("rejects invalid description", (description) => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        description,
      }).success
    ).toBe(false);
  });

  it.each([10, 5000])(
    "accepts a description with %i characters",
    (length) => {
      expect(
        faultReportSchema.safeParse({
          ...validReport,
          description: "a".repeat(length),
        }).success
      ).toBe(true);
    }
  );

  it("requires privacy consent", () => {
    expect(
      faultReportSchema.safeParse({
        ...validReport,
        privacy: false,
      }).success
    ).toBe(false);
  });

  it("rejects missing required fields", () => {
    expect(
      faultReportSchema.safeParse({}).success
    ).toBe(false);
  });
});