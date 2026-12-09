"use server";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
} from "@/lib/auth/session";

import {
  checkAuthRateLimit,
} from "@/lib/security/auth-rate-limit";

import {
  clearPendingTwoFactor,
} from "@/lib/auth/two-factor-replacement";

import {
  verifyCredentials,
  registerFailedAttempt,
} from "@/lib/auth/credentials";

import {
  hashPassword,
} from "@/lib/auth/password";

import {
  decryptSecret,
} from "@/lib/auth/encryption";

import {
  verifyTwoFactorToken,
} from "@/lib/auth/totp";

import {
  changePasswordSchema,
} from "@/lib/validations/security";

import type {
  ChangePasswordActionState,
} from "@/types/security";

import { signOut } from "@/auth";

const VERIFICATION_ERROR =
  "Verifieringen misslyckades. Kontrollera dina uppgifter eller försök igen senare.";

export async function changePassword(
  _state: ChangePasswordActionState,
  formData: FormData
): Promise<ChangePasswordActionState> {
  const currentUser = await requireUser();

    const allowed =
    await checkAuthRateLimit({
      type: "change-password",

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
    changePasswordSchema.safeParse({
      currentPassword:
        formData.get("currentPassword"),

      newPassword:
        formData.get("newPassword"),

      confirmPassword:
        formData.get("confirmPassword"),

      code:
        formData.get("code"),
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
    currentPassword,
    newPassword,
    code,
  } = validation.data;

  try {
    const user = await verifyCredentials(
      currentUser.email,
      currentPassword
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

    const newPasswordHash =
      await hashPassword(newPassword);

    const updated =
      await prisma.user.updateMany({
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
          passwordHash:
            newPasswordHash,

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
      return {
        success: false,

        error:
          "Verifieringen kunde inte slutföras. Vänta på en ny kod och försök igen.",
      };
    }
  } catch {
    return {
      success: false,

      error:
        "Lösenordet kunde inte ändras. Försök igen senare.",
    };
  }

  // The password has been updated.
  // End the current session.

  await signOut({
    redirectTo:
      "/admin/login?passwordChanged=1",
  });

  return {
    success: true,
    message: "Ditt lösenord har ändrats.",
  };
}