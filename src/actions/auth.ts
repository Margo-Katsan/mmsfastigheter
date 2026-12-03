"use server";

import { z } from "zod";
import { AuthError } from "next-auth";

import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/auth";

import {
  verifyCredentials,
  registerFailedAttempt,
} from "@/lib/auth/credentials";

import {
  createTwoFactorSecret,
  createTwoFactorQRCode,
  verifyTwoFactorToken,
} from "@/lib/auth/totp";

import { encryptSecret, decryptSecret } from "@/lib/auth/encryption";

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

const loginSchema = credentialsSchema.extend({
  code: z.string().regex(/^\d{6}$/),
});

type ActionState = {
  error?: string;
};

const INVALID_CREDENTIALS =
  "Inloggningen misslyckades. Kontrollera dina uppgifter eller försök igen senare.";

export async function login(
  _state: ActionState,
  formData: FormData
): Promise<ActionState> {
  const validation = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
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

export async function beginTwoFactorSetup(
  formData: FormData
) {
  const validation = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validation.success) {
    return { error: INVALID_CREDENTIALS };
  }

  const user = await verifyCredentials(
    validation.data.email,
    validation.data.password
  );

  if (!user || user.twoFactorEnabled) {
    return { error: INVALID_CREDENTIALS };
  }

  const secret = createTwoFactorSecret();
  const encryptedSecret = encryptSecret(secret);

  const updated = await prisma.user.updateMany({
    where: {
      id: user.id,
      isActive: true,
      twoFactorEnabled: false,
      sessionVersion: user.sessionVersion,
    },

    data: {
      twoFactorSecret: encryptedSecret,
    },
  });

  if (updated.count !== 1) {
    return { error: INVALID_CREDENTIALS };
  }

  const qrCode = await createTwoFactorQRCode(
    user.email,
    secret
  );

  return {
    success: true,
    qrCode,
    secret,
  };
}

export async function confirmTwoFactorSetup(
  formData: FormData
) {
  const validation = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    code: formData.get("code"),
  });

  if (!validation.success) {
    return { error: "Kontrollera dina uppgifter." };
  }

  const { email, password, code } = validation.data;

  const user = await verifyCredentials(
    email,
    password
  );

  if (
    !user ||
    user.twoFactorEnabled ||
    !user.twoFactorSecret
  ) {
    return { error: INVALID_CREDENTIALS };
  }

  const secret = decryptSecret(
    user.twoFactorSecret
  );

  const timeStep =
    await verifyTwoFactorToken(secret, code);

  if (timeStep === null) {
    await registerFailedAttempt(user.id);

    return {
      error: "Ogiltig verifieringskod.",
    };
  }

  const updated = await prisma.user.updateMany({
    where: {
      id: user.id,
      isActive: true,
      twoFactorEnabled: false,
      twoFactorSecret: user.twoFactorSecret,
      sessionVersion: user.sessionVersion,

      OR: [
        { lockedUntil: null },
        { lockedUntil: { lte: new Date() } },
      ],
    },

    data: {
      twoFactorEnabled: true,
      twoFactorLastStep: timeStep,
      failedLoginAttempts: 0,
      lockedUntil: null,

      sessionVersion: {
        increment: 1,
      },
    },
  });

  if (updated.count !== 1) {
    return { error: INVALID_CREDENTIALS };
  }

  return { success: true };
}

export async function logout() {
  await signOut({
    redirectTo: "/admin/login",
  });
}