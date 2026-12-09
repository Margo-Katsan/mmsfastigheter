"use server";

import { z } from "zod";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
} from "@/lib/auth/session";

import {
  checkAuthRateLimit,
} from "@/lib/security/auth-rate-limit";

import {
  verifyCredentials,
  registerFailedAttempt,
} from "@/lib/auth/credentials";

import {
  encryptSecret,
  decryptSecret,
} from "@/lib/auth/encryption";

import {
  createTwoFactorSecret,
  createTwoFactorQRCode,
  verifyTwoFactorToken,
} from "@/lib/auth/totp";

import {
  consumeRecoveryCode,
  replaceRecoveryCodes,
  isRecoveryCode,
} from "@/lib/auth/recovery-codes";

import {
  createReplacementToken,
  hashReplacementToken,
  isReplacementToken,
  getReplacementExpiration,
  clearPendingTwoFactor,
} from "@/lib/auth/two-factor-replacement";

import type {
  Prisma,
} from "@/generated/prisma/client";

const VERIFICATION_ERROR =
  "Verifieringen misslyckades. Kontrollera dina uppgifter eller försök igen senare.";

const beginSchema = z
  .object({
    password: z.string().min(1).max(128),

    method: z.enum([
      "totp",
      "recovery",
    ]),

    code: z.string().trim().min(1).max(128),
  })
  .superRefine((data, ctx) => {
    const valid =
      data.method === "totp"
        ? /^\d{6}$/.test(data.code)
        : isRecoveryCode(data.code);

    if (!valid) {
      ctx.addIssue({
        code: "custom",
        path: ["code"],
        message: "Ogiltig verifieringskod.",
      });
    }
  });

const confirmSchema = z.object({
  token: z.string().refine(
    isReplacementToken
  ),

  code: z.string().trim().regex(/^\d{6}$/),
});

class InvalidRecoveryCodeError extends Error {
  constructor() {
    super("Invalid recovery code.");

    this.name =
      "InvalidRecoveryCodeError";
  }
}

export type BeginReplacementResult = {
  success?: boolean;
  error?: string;
  token?: string;
  qrCode?: string;
  secret?: string;
  expiresAt?: string;
};

export type ConfirmReplacementResult = {
  success?: boolean;
  error?: string;
  codes?: string[];
};

// Begin replacement

export async function beginTwoFactorReplacement(
  formData: FormData
): Promise<BeginReplacementResult> {
  const currentUser =
    await requireUser();

      const allowed =
    await checkAuthRateLimit({
      type: "two-factor-begin",

      userId: currentUser.id,
    });

  if (!allowed) {
    return {
      error:
        "För många försök. Försök igen senare.",
    };
  }

  const validation =
    beginSchema.safeParse({
      password: formData.get("password"),

      method: formData.get("method"),

      code: formData.get("code"),
    });

  if (!validation.success) {
    return {
      error: "Kontrollera dina uppgifter.",
    };
  }

  const {
    password,
    method,
    code,
  } = validation.data;

  try {
    const user =
      await verifyCredentials(
        currentUser.email,
        password
      );

    if (
      !user ||
      user.id !== currentUser.id ||
      user.sessionVersion !==
        currentUser.sessionVersion ||
      !user.isActive ||
      !user.twoFactorEnabled ||
      !user.twoFactorSecret
    ) {
      return {
        error: VERIFICATION_ERROR,
      };
    }

    let timeStep: bigint | null = null;

    if (method === "totp") {
      const currentSecret =
        decryptSecret(
          user.twoFactorSecret
        );

      timeStep =
        await verifyTwoFactorToken(
          currentSecret,
          code
        );

      if (timeStep === null) {
        await registerFailedAttempt(
          user.id
        );

        return {
          error: VERIFICATION_ERROR,
        };
      }
    }

    const newSecret =
      createTwoFactorSecret();

    const encryptedSecret =
      encryptSecret(newSecret);

    const token =
      createReplacementToken();

    const tokenHash =
      hashReplacementToken(token);

    const expiresAt =
      getReplacementExpiration();

    const qrCode =
      await createTwoFactorQRCode(
        user.email,
        newSecret
      );

    const updated =
      await prisma.$transaction(
        async (tx) => {
          const conditions:
            Prisma.UserWhereInput[] = [
              {
                OR: [
                  {
                    lockedUntil: null,
                  },
                  {
                    lockedUntil: {
                      lte: new Date(),
                    },
                  },
                ],
              },
            ];

          if (timeStep !== null) {
            conditions.push({
              OR: [
                {
                  twoFactorLastStep: null,
                },
                {
                  twoFactorLastStep: {
                    lt: timeStep,
                  },
                },
              ],
            });
          }

          const result =
            await tx.user.updateMany({
              where: {
                id: user.id,

                passwordHash:
                  user.passwordHash,

                isActive: true,

                twoFactorEnabled: true,

                twoFactorSecret:
                  user.twoFactorSecret,

                sessionVersion:
                  user.sessionVersion,

                AND: conditions,
              },

              data: {
                twoFactorPendingSecret:
                  encryptedSecret,

                twoFactorPendingExpiresAt:
                  expiresAt,

                twoFactorPendingTokenHash:
                  tokenHash,

                twoFactorPendingSessionVersion:
                  user.sessionVersion,

                ...(timeStep !== null
                  ? {
                      twoFactorLastStep:
                        timeStep,
                    }
                  : {}),

                failedLoginAttempts: 0,

                lockedUntil: null,
              },
            });

          if (result.count !== 1) {
            return false;
          }

          if (method === "recovery") {
            const consumed =
              await consumeRecoveryCode(
                tx,
                user.id,
                code
              );

            if (!consumed) {
              throw new InvalidRecoveryCodeError();
            }
          }

          return true;
        }
      );

    if (!updated) {
      return {
        error: VERIFICATION_ERROR,
      };
    }

    return {
      success: true,

      token,

      qrCode,

      secret: newSecret,

      expiresAt:
        expiresAt.toISOString(),
    };
  } catch (error) {
    if (
      error instanceof
      InvalidRecoveryCodeError
    ) {
      await registerFailedAttempt(
        currentUser.id
      );

      return {
        error: VERIFICATION_ERROR,
      };
    }

    return {
      error:
        "Bytet kunde inte påbörjas. Försök igen senare.",
    };
  }
}

// Confirm replacement

export async function confirmTwoFactorReplacement(
  formData: FormData
): Promise<ConfirmReplacementResult> {
  const currentUser =
    await requireUser();

      const allowed =
    await checkAuthRateLimit({
      type: "two-factor-confirm",

      userId: currentUser.id,
    });

  if (!allowed) {
    return {
      error:
        "För många försök. Försök igen senare.",
    };
  }

  const validation =
    confirmSchema.safeParse({
      token: formData.get("token"),

      code: formData.get("code"),
    });

  if (!validation.success) {
    return {
      error: "Kontrollera verifieringskoden.",
    };
  }

  const {
    token,
    code,
  } = validation.data;

  const tokenHash =
    hashReplacementToken(token);

  try {
    const user =
      await prisma.user.findUnique({
        where: {
          id: currentUser.id,
        },
      });

    if (
      !user ||
      !user.isActive ||
      !user.twoFactorEnabled ||
      !user.twoFactorSecret ||
      !user.twoFactorPendingSecret ||
      !user.twoFactorPendingExpiresAt ||
      user.twoFactorPendingExpiresAt.getTime() <=
        Date.now() ||
      user.twoFactorPendingTokenHash !==
        tokenHash ||
      user.sessionVersion !==
        currentUser.sessionVersion ||
      user.twoFactorPendingSessionVersion !==
        user.sessionVersion
    ) {
      return {
        error:
          "Begäran är ogiltig eller har gått ut. Börja om.",
      };
    }

    if (
      user.lockedUntil &&
      user.lockedUntil.getTime() >
        Date.now()
    ) {
      return {
        error: VERIFICATION_ERROR,
      };
    }

    const newSecret =
      decryptSecret(
        user.twoFactorPendingSecret
      );

    const timeStep =
      await verifyTwoFactorToken(
        newSecret,
        code
      );

    if (timeStep === null) {
      await registerFailedAttempt(
        user.id
      );

      return {
        error: VERIFICATION_ERROR,
      };
    }

    const codes =
      await prisma.$transaction(
        async (tx) => {
          const updated =
            await tx.user.updateMany({
              where: {
                id: user.id,

                isActive: true,

                passwordHash:
                  user.passwordHash,

                twoFactorEnabled: true,

                twoFactorSecret:
                  user.twoFactorSecret,

                sessionVersion:
                  user.sessionVersion,

                twoFactorPendingSecret:
                  user.twoFactorPendingSecret,

                twoFactorPendingTokenHash:
                  tokenHash,

                twoFactorPendingSessionVersion:
                  user.sessionVersion,

                twoFactorPendingExpiresAt: {
                  gt: new Date(),
                },

                OR: [
                  {
                    lockedUntil: null,
                  },
                  {
                    lockedUntil: {
                      lte: new Date(),
                    },
                  },
                ],
              },

              data: {
                twoFactorSecret:
                  user.twoFactorPendingSecret,

                twoFactorEnabled: true,

                twoFactorLastStep:
                  timeStep,

                failedLoginAttempts: 0,

                lockedUntil: null,

                sessionVersion: {
                  increment: 1,
                },

                ...clearPendingTwoFactor(),
              },
            });

          if (updated.count !== 1) {
            return null;
          }

          return replaceRecoveryCodes(
            tx,
            user.id
          );
        }
      );

    if (!codes) {
      return {
        error:
          "Bytet kunde inte slutföras. Börja om.",
      };
    }

    return {
      success: true,

      codes,
    };
  } catch {
    return {
      error:
        "Autentiseringsappen kunde inte bytas. Försök igen senare.",
    };
  }
}

// Cancel replacement

export async function cancelTwoFactorReplacement(
  token: string
): Promise<{
  success?: boolean;
  error?: string;
}> {
  const currentUser =
    await requireUser();

  if (
    typeof token !== "string" ||
    !isReplacementToken(token)
  ) {
    return {
      error: "Ogiltig begäran.",
    };
  }

  try {
    const updated =
      await prisma.user.updateMany({
        where: {
          id: currentUser.id,

          isActive: true,

          twoFactorEnabled: true,

          sessionVersion:
            currentUser.sessionVersion,

          twoFactorPendingSessionVersion:
            currentUser.sessionVersion,

          twoFactorPendingTokenHash:
            hashReplacementToken(token),
        },

        data:
          clearPendingTwoFactor(),
      });

    if (updated.count !== 1) {
      return {
        error:
          "Begäran är inte längre aktiv.",
      };
    }

    return {
      success: true,
    };
  } catch {
    return {
      error:
        "Bytet kunde inte avbrytas.",
    };
  }
}