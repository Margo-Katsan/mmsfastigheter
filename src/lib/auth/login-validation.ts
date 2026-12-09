import "server-only";

import { z } from "zod";

import {
  isRecoveryCode,
  normalizeRecoveryCode,
} from "@/lib/auth/recovery-codes";

export const credentialsSchema = z.object({
  email: z.string().trim().email().max(254),

  password: z.string().min(1).max(128),
});

export const twoFactorLoginSchema =
  credentialsSchema.extend({
    code: z.string().regex(/^\d{6}$/),
  });

export const loginSchema =
  credentialsSchema
    .extend({
      method: z
        .enum(["totp", "recovery"])
        .default("totp"),

      code: z.string().trim().min(1).max(128),
    })
    .superRefine((data, ctx) => {
      if (data.method === "totp") {
        if (!/^\d{6}$/.test(data.code)) {
          ctx.addIssue({
            code: "custom",
            path: ["code"],
            message: "Ogiltig verifieringskod.",
          });
        }

        return;
      }

      if (!isRecoveryCode(data.code)) {
        ctx.addIssue({
          code: "custom",
          path: ["code"],
          message: "Ogiltig återställningskod.",
        });
      }
    })
    .transform((data) => ({
      ...data,

      email: data.email.toLowerCase(),

      code:
        data.method === "recovery"
          ? normalizeRecoveryCode(data.code)
          : data.code,
    }));