"use server";

import { revalidatePath } from "next/cache";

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
  decryptSecret,
} from "@/lib/auth/encryption";

import {
  verifyTwoFactorToken,
} from "@/lib/auth/totp";

import {
  replaceRecoveryCodes,
} from "@/lib/auth/recovery-codes";

import {
  generateRecoveryCodesSchema,
} from "@/lib/validations/security";

import type {
  RecoveryCodesActionState,
} from "@/types/security";

const VERIFICATION_ERROR =
  "Verifieringen misslyckades. Kontrollera dina uppgifter eller försök igen senare.";

export async function regenerateRecoveryCodes(
  _state: RecoveryCodesActionState,
  formData: FormData
): Promise<RecoveryCodesActionState> {
  // Always verify the current session.
  const currentUser = await requireUser();

    const allowed =
    await checkAuthRateLimit({
      type: "recovery-codes",

      userId: currentUser.id,
    });

  if (!allowed) {
    return {
      success: false,

      error:
        "För många försök. Försök igen senare.",
    };
  }

  const validation =
    generateRecoveryCodesSchema.safeParse({
      password: formData.get("password"),

      code: formData.get("code"),
    });

  if (!validation.success) {
    return {
      success: false,

      error: "Kontrollera dina uppgifter.",

      errors:
        validation.error.flatten().fieldErrors,
    };
  }

  const {
    password,
    code,
  } = validation.data;

  try {
    // Reauthenticate the current user.
    const user = await verifyCredentials(
      currentUser.email,
      password
    );

    if (
      !user ||
      user.id !== currentUser.id ||
      user.sessionVersion !== currentUser.sessionVersion ||
      !user.isActive ||
      !user.twoFactorEnabled ||
      !user.twoFactorSecret
    ) {
      return {
        success: false,

        error: VERIFICATION_ERROR,
      };
    }

    const secret = decryptSecret(
      user.twoFactorSecret
    );

    const timeStep =
      await verifyTwoFactorToken(
        secret,
        code
      );

    if (timeStep === null) {
      await registerFailedAttempt(
        user.id
      );

      return {
        success: false,

        error: VERIFICATION_ERROR,
      };
    }

    const codes =
      await prisma.$transaction(
        async (tx) => {
          // Acquire the user's row lock and
          // atomically verify account state.

          const updated =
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

                AND: [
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
                  {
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
                  },
                ],
              },

              data: {
                twoFactorLastStep:
                  timeStep,

                failedLoginAttempts: 0,

                lockedUntil: null,
              },
            });

          if (updated.count !== 1) {
            return null;
          }

          // Replace the previous codes within
          // the same database transaction.

          return replaceRecoveryCodes(
            tx,
            user.id
          );
        }
      );

    if (!codes) {
      return {
        success: false,

        error:
          "Verifieringskoden kunde inte användas. Vänta på en ny kod och försök igen.",
      };
    }

    revalidatePath("/admin/sakerhet");

    return {
      success: true,

      message:
        "Nya återställningskoder har genererats.",

      codes,
    };
  } catch {
    // Never log passwords, TOTP secrets
    // or plaintext recovery codes.

    return {
      success: false,

      error:
        "Återställningskoderna kunde inte genereras. Försök igen senare.",
    };
  }
}