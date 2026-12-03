import { z } from "zod";

import {
  propertyImageOptions,
} from "@/data/admin-property-options";

export function createSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const optionalInteger = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      (
        /^\d+$/.test(value) &&
        Number.isSafeInteger(Number(value)) &&
        Number(value) > 0 &&
        Number(value) <= 100000000
      ),
    "Ange ett giltigt positivt heltal."
  )
  .transform((value) =>
    value === "" ? null : Number(value)
  );

export const propertySchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Ange fastighetens namn.")
    .max(150),

  slug: z
    .string()
    .trim()
    .min(3, "Ange en giltig webbadress.")
    .max(180)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Använd endast små bokstäver, siffror och bindestreck."
    ),

  location: z
    .string()
    .trim()
    .min(2, "Ange ort.")
    .max(100)
    .refine(
      (value) => createSlug(value).length > 0,
      "Ange en giltig ort."
    ),

  type: z.enum([
    "RESIDENTIAL",
    "COMMERCIAL",
    "INDUSTRIAL",
    "DEVELOPMENT",
  ]),

  status: z.enum([
    "FOR_SALE",
    "FOR_RENT",
    "FOR_SALE_OR_RENT",
  ]),

  publicationStatus: z.enum([
    "DRAFT",
    "PUBLISHED",
    "ARCHIVED",
  ]),

  description: z
    .string()
    .trim()
    .min(10, "Beskrivningen måste innehålla minst 10 tecken.")
    .max(10000),

  contactText: z.string().trim().max(1000),

  ctaLabel: z.string().trim().max(100),

  area: optionalInteger,

  apartments: optionalInteger,

  featured: z.boolean(),

  sortOrder: z.coerce
    .number()
    .int()
    .min(0)
    .max(10000),

  image: z.string().max(500).refine(
    (value) =>
      propertyImageOptions.some(
        (option) => option.value === value
      ),
    "Välj en giltig bild."
  ),
});