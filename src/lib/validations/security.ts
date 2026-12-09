import "server-only";

import { z } from "zod";

export const generateRecoveryCodesSchema =
  z.object({
    password: z
      .string()
      .min(1, "Ange ditt nuvarande lösenord.")
      .max(128, "Lösenordet är för långt."),

    code: z
      .string()
      .trim()
      .regex(
        /^\d{6}$/,
        "Ange en giltig sexsiffrig verifieringskod."
      ),
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Ange ditt nuvarande lösenord.")
      .max(128, "Lösenordet är för långt."),

    newPassword: z
      .string()
      .min(
        15,
        "Lösenordet måste innehålla minst 15 tecken."
      )
      .max(
        72,
        "Lösenordet är för långt."
      )
      .refine(
        (value) =>
          Buffer.byteLength(value, "utf8") <= 72,
        "Lösenordet får innehålla högst 72 byte."
      )
      .refine(
        (value) => value.trim().length > 0,
        "Ange ett giltigt lösenord."
      ),

    confirmPassword: z
      .string()
      .min(1, "Bekräfta ditt nya lösenord.")
      .max(72, "Lösenordet är för långt."),

    code: z
      .string()
      .trim()
      .regex(
        /^\d{6}$/,
        "Ange en giltig sexsiffrig verifieringskod."
      ),
  })
  .superRefine((data, ctx) => {
    if (
      data.newPassword !==
      data.confirmPassword
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Lösenorden matchar inte.",
      });
    }

    if (
      data.currentPassword ===
      data.newPassword
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["newPassword"],
        message:
          "Det nya lösenordet måste skilja sig från det nuvarande.",
      });
    }
  });