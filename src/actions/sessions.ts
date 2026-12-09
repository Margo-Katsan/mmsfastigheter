"use server";

import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { signOut } from "@/auth";

import {
  requireUser,
} from "@/lib/auth/session";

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
  clearPendingTwoFactor,
} from "@/lib/auth/two-factor-replacement";

import {
  checkAuthRateLimit,
} from "@/lib/security/auth-rate-limit";

type ActionState = {
  error?: string;
};

const revokeSessionsSchema = z.object({
  password: z.string().min(1).max(128),

  code: z.string().trim().regex(/^\d{6}$/),
});

const VERIFICATION_ERROR =
  "Verifieringen misslyckades. Kontrollera dina uppgifter eller försök igen senare.";

export async function revokeAllSessions(
  _state: ActionState,
  formData: FormData
): Promise<ActionState> {
  const currentUser = await requireUser();

  const allowed =
    await checkAuthRateLimit({
      type: "revoke-sessions",
      userId: currentUser.id,
    });

  if (!allowed) {
    return {
      error:
        "För många försök. Försök igen senare.",
    };
  }

  const validation =
    revokeSessionsSchema.safeParse({
      password: formData.get("password"),

      code: formData.get("code"),
    });

  if (!validation.success) {
    return {
      error: "Kontrollera dina uppgifter.",
    };
  }

  const {
    password,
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
        error: VERIFICATION_ERROR,
      };
    }

    const updated =
      await prisma.user.updateMany({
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
          sessionVersion: {
            increment: 1,
          },

          twoFactorLastStep:
            timeStep,

          failedLoginAttempts: 0,

          lockedUntil: null,

          ...clearPendingTwoFactor(),
        },
      });

    if (updated.count !== 1) {
      return {
        error:
          "Verifieringen kunde inte slutföras. Vänta på en ny kod och försök igen.",
      };
    }
  } catch {
    return {
      error:
        "Sessionerna kunde inte avslutas. Försök igen senare.",
    };
  }

  await signOut({
    redirectTo: "/admin/login",
  });

  return {};
}