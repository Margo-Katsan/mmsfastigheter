import { z } from "zod";

export const siteSettingsSchema = z.object({
  established: z
    .string()
    .trim()
    .regex(
      /^\d{4}$/,
      "Ange ett giltigt årtal."
    )
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(
          1800,
          "Årtalet får inte vara tidigare än 1800."
        )
        .refine(
          (year) =>
            year <= new Date().getFullYear(),
          "Årtalet får inte ligga i framtiden."
        )
    ),

  region: z
    .string()
    .trim()
    .min(
      2,
      "Ange ett verksamhetsområde."
    )
    .max(
      100,
      "Verksamhetsområdet är för långt."
    ),

  propertyArea: z
    .string()
    .trim()
    .regex(
      /^\d+$/,
      "Ange en giltig fastighetsyta."
    )
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(
          0,
          "Fastighetsytan får inte vara negativ."
        )
        .max(
          100_000_000,
          "Fastighetsytan är för stor."
        )
    ),

  description: z
    .string()
    .trim()
    .min(
      10,
      "Beskrivningen måste innehålla minst 10 tecken."
    )
    .max(
      15000,
      "Beskrivningen är för lång."
    ),

  development: z
    .string()
    .trim()
    .max(
      15000,
      "Texten är för lång."
    ),

  projectContactId: z
    .string()
    .trim()
    .max(
      100,
      "Ogiltig kontaktperson."
    )
    .refine(
      (value) =>
        value === "" ||
        /^c[a-z0-9]{24}$/i.test(value),
      "Välj en giltig kontaktperson."
    ),
});