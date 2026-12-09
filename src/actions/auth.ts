"use server";

import { z } from "zod";
import { AuthError } from "next-auth";

import { prisma } from "@/lib/prisma";

import {
  signIn,
  signOut,
} from "@/auth";

import {
  checkAuthRateLimit,
} from "@/lib/security/auth-rate-limit";

import {
  verifyCredentials,
  registerFailedAttempt,
} from "@/lib/auth/credentials";

import {
  createTwoFactorSecret,
  createTwoFactorQRCode,
  verifyTwoFactorToken,
} from "@/lib/auth/totp";

import {
  encryptSecret,
  decryptSecret,
} from "@/lib/auth/encryption";

import {
  credentialsSchema,
  twoFactorLoginSchema,
  loginSchema,
} from "@/lib/auth/login-validation";

import {
  isEnrollmentCode,
  verifyEnrollmentCode,
} from "@/lib/auth/enrollment-code";

import {
  createReplacementToken,
  hashReplacementToken,
  isReplacementToken,
  getReplacementExpiration,
  clearPendingTwoFactor,
} from "@/lib/auth/two-factor-replacement";

type ActionState = {
  error?: string;
};

type BeginSetupResult = {
  success?: boolean;
  error?: string;
  qrCode?: string;
  secret?: string;
  token?: string;
  expiresAt?: string;
};

const INVALID_CREDENTIALS =
  "Inloggningen misslyckades. Kontrollera dina uppgifter eller försök igen senare.";

const ENROLLMENT_ERROR =
  "Aktiveringen misslyckades. Kontrollera dina uppgifter eller kontakta administratören.";

const beginSetupSchema =
  credentialsSchema.extend({
    enrollmentCode: z
      .string()
      .trim()
      .min(1)
      .max(128)
      .refine(isEnrollmentCode),
  });

const confirmSetupSchema =
  twoFactorLoginSchema.extend({
    token: z
      .string()
      .refine(isReplacementToken),
  });

// Login

export async function login(
  _state: ActionState,
  formData: FormData
): Promise<ActionState> {
  const validation =
    loginSchema.safeParse({
      email: formData.get("email"),

      password: formData.get("password"),

      method:
        formData.get("method") ?? "totp",

      code: formData.get("code"),
    });

  if (!validation.success) {
    return {
      error: "Kontrollera dina uppgifter.",
    };
  }

  try {
    await signIn("credentials", {
      ...validation.data,

      redirectTo: "/admin",
    });

    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: INVALID_CREDENTIALS,
      };
    }

    throw error;
  }
}

// Begin initial 2FA setup

export async function beginTwoFactorSetup(
  formData: FormData
): Promise<BeginSetupResult> {

    const allowed =
    await checkAuthRateLimit({
      type: "enrollment",
    });

  if (!allowed) {
    return {
      error: ENROLLMENT_ERROR,
    };
  }
  const validation =
    beginSetupSchema.safeParse({
      email: formData.get("email"),

      password: formData.get("password"),

      enrollmentCode:
        formData.get("enrollmentCode"),
    });

  if (!validation.success) {
    return {
      error: ENROLLMENT_ERROR,
    };
  }

  const {
    email,
    password,
    enrollmentCode,
  } = validation.data;

  try {
    const user =
      await verifyCredentials(
        email,
        password
      );

    if (
      !user ||
      !user.isActive ||
      user.twoFactorEnabled ||
      !user.twoFactorEnrollmentCodeHash ||
      !user.twoFactorEnrollmentExpiresAt
    ) {
      return {
        error: ENROLLMENT_ERROR,
      };
    }

    if (
      user.twoFactorEnrollmentExpiresAt.getTime()
        <= Date.now()
    ) {
      return {
        error: ENROLLMENT_ERROR,
      };
    }

    const validEnrollment =
      verifyEnrollmentCode(
        enrollmentCode,
        user.twoFactorEnrollmentCodeHash
      );

    if (!validEnrollment) {
      await registerFailedAttempt(
        user.id
      );

      return {
        error: ENROLLMENT_ERROR,
      };
    }

    const secret =
      createTwoFactorSecret();

    const encryptedSecret =
      encryptSecret(secret);

    const token =
      createReplacementToken();

    const tokenHash =
      hashReplacementToken(token);

    const expiresAt =
      getReplacementExpiration();

    const qrCode =
      await createTwoFactorQRCode(
        user.email,
        secret
      );

    const updated =
      await prisma.user.updateMany({
        where: {
          id: user.id,

          isActive: true,

          twoFactorEnabled: false,

          passwordHash:
            user.passwordHash,

          sessionVersion:
            user.sessionVersion,

          twoFactorEnrollmentCodeHash:
            user.twoFactorEnrollmentCodeHash,

          twoFactorEnrollmentExpiresAt: {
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
          twoFactorPendingSecret:
            encryptedSecret,

          twoFactorPendingExpiresAt:
            expiresAt,

          twoFactorPendingTokenHash:
            tokenHash,

          twoFactorPendingSessionVersion:
            user.sessionVersion,

          twoFactorEnrollmentCodeHash:
            null,

          twoFactorEnrollmentExpiresAt:
            null,

          failedLoginAttempts: 0,

          lockedUntil: null,
        },
      });

    if (updated.count !== 1) {
      return {
        error: ENROLLMENT_ERROR,
      };
    }

    return {
      success: true,
      qrCode,
      secret,
      token,

      expiresAt:
        expiresAt.toISOString(),
    };
  } catch {
    return {
      error: ENROLLMENT_ERROR,
    };
  }
}

// Confirm initial 2FA setup

export async function confirmTwoFactorSetup(
  formData: FormData
) {
    const allowed =
    await checkAuthRateLimit({
      type: "enrollment",
    });

  if (!allowed) {
    return {
      error: ENROLLMENT_ERROR,
    };
  }
  const validation =
    confirmSetupSchema.safeParse({
      email: formData.get("email"),

      password: formData.get("password"),

      token: formData.get("token"),

      code: formData.get("code"),
    });

  if (!validation.success) {
    return {
      error: ENROLLMENT_ERROR,
    };
  }

  const {
    email,
    password,
    token,
    code,
  } = validation.data;

  try {
    const user =
      await verifyCredentials(
        email,
        password
      );

    const tokenHash =
      hashReplacementToken(token);

    if (
      !user ||
      !user.isActive ||
      user.twoFactorEnabled ||
      !user.twoFactorPendingSecret ||
      !user.twoFactorPendingExpiresAt ||
      user.twoFactorPendingExpiresAt.getTime()
        <= Date.now() ||
      user.twoFactorPendingTokenHash !==
        tokenHash ||
      user.twoFactorPendingSessionVersion !==
        user.sessionVersion
    ) {
      return {
        error: ENROLLMENT_ERROR,
      };
    }

    const secret =
      decryptSecret(
        user.twoFactorPendingSecret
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
        error:
          "Ogiltig verifieringskod.",
      };
    }

    const updated =
      await prisma.user.updateMany({
        where: {
          id: user.id,

          isActive: true,

          twoFactorEnabled: false,

          passwordHash:
            user.passwordHash,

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
          twoFactorEnabled: true,

          twoFactorSecret:
            user.twoFactorPendingSecret,

          twoFactorLastStep:
            timeStep,

          failedLoginAttempts: 0,

          lockedUntil: null,

          twoFactorEnrollmentCodeHash:
            null,

          twoFactorEnrollmentExpiresAt:
            null,

          ...clearPendingTwoFactor(),

          sessionVersion: {
            increment: 1,
          },
        },
      });

    if (updated.count !== 1) {
      return {
        error: ENROLLMENT_ERROR,
      };
    }

    return {
      success: true,
    };
  } catch {
    return {
      error: ENROLLMENT_ERROR,
    };
  }
}

// Logout

export async function logout() {
  await signOut({
    redirectTo: "/admin/login",
  });
}