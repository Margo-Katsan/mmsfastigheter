import { z } from "zod";

export function formatPhoneHref(phone: string) {
  const cleaned = phone
    .trim()
    .replace(/[\s().-]/g, "");

  if (cleaned.startsWith("00")) {
    return `+${cleaned.slice(2)}`;
  }

  if (cleaned.startsWith("0")) {
    return `+46${cleaned.slice(1)}`;
  }

  return cleaned;
}

export const teamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ange medarbetarens namn.")
    .max(100),

  role: z
    .string()
    .trim()
    .min(2, "Ange medarbetarens befattning.")
    .max(100),

  description: z
    .string()
    .trim()
    .max(5000),

  phone: z
    .string()
    .trim()
    .max(40)
    .refine(
      (value) =>
        value === "" ||
        (
          /^[+\d\s().-]+$/.test(value) &&
          /^\+?[1-9]\d{6,14}$/.test(
            formatPhoneHref(value)
          )
        ),
      "Ange ett giltigt telefonnummer."
    ),

  email: z
    .string()
    .trim()
    .max(254)
    .refine(
      (value) =>
        value === "" ||
        z.string().email().safeParse(value).success,
      "Ange en giltig e-postadress."
    ),

  imageUrl: z.string().trim().max(1000),

  sortOrder: z.coerce
    .number()
    .int()
    .min(0)
    .max(10000),

  isActive: z.boolean(),
});