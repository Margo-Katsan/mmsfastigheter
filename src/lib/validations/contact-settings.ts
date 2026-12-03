import { z } from "zod";

import { formatPhoneHref } from "./team";

const optionalEmail = z
  .string()
  .trim()
  .max(254)
  .refine(
    (value) =>
      value === "" ||
      z.string().email().safeParse(value).success,
    "Ange en giltig e-postadress."
  );

const optionalPhone = z
  .string()
  .trim()
  .max(40)
  .refine(
    (value) =>
      value === "" ||
      (
        /^[+\d\s().-]+$/.test(value) &&
        /^\+[1-9]\d{6,14}$/.test(
          formatPhoneHref(value)
        )
      ),
    "Ange ett giltigt telefonnummer."
  );

function socialUrl(domain: string) {
  return z
    .string()
    .trim()
    .max(500)
    .refine((value) => {
      if (!value) {
        return true;
      }

      try {
        const url = new URL(value);

        return (
          url.protocol === "https:" &&
          !url.username &&
          !url.password &&
          !url.port &&
          (
            url.hostname === domain ||
            url.hostname === `www.${domain}`
          )
        );
      } catch {
        return false;
      }
    }, `Ange en giltig länk till ${domain}.`);
}

export const contactSettingsSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Ange företagets namn.")
    .max(150),

  organisationNumber: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        /^\d{6}-?\d{4}$/.test(value),
      "Ange organisationsnummer, exempelvis 556000-0000."
    ),

  address: z
    .string()
    .trim()
    .max(200),

  postalCode: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        /^\d{3}\s?\d{2}$/.test(value),
      "Ange ett giltigt postnummer."
    ),

  city: z
    .string()
    .trim()
    .max(100),

  phone: optionalPhone,

  email: optionalEmail,

  maintenanceEmail: z
    .string()
    .trim()
    .email("Ange en giltig e-postadress.")
    .max(254),

  emergencyPhone: optionalPhone,

  facebookUrl: socialUrl("facebook.com"),

  instagramUrl: socialUrl("instagram.com"),

  linkedinUrl: socialUrl("linkedin.com"),
});