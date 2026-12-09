import "server-only";

import { prisma } from "@/lib/prisma";

import type {
  Prisma,
} from "@/generated/prisma/client";

import {
  decryptSecret,
} from "@/lib/auth/encryption";

import {
  verifyTwoFactorToken,
} from "@/lib/auth/totp";

import {
  consumeRecoveryCode,
} from "@/lib/auth/recovery-codes";

import {
  registerFailedAttempt,
} from "@/lib/auth/credentials";

type LoginUser = {
  id: string;
  passwordHash: string;
  isActive: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
  sessionVersion: number;
};

type CompleteLoginOptions = {
  user: LoginUser;
  method: "totp" | "recovery";
  code: string;
};

class InvalidRecoveryCodeError extends Error {
  constructor() {
    super("Invalid recovery code.");

    this.name = "InvalidRecoveryCodeError";
  }
}

function getLoginConditions(
  user: LoginUser
): Prisma.UserWhereInput {
  return {
    id: user.id,

    passwordHash: user.passwordHash,

    isActive: true,

    twoFactorEnabled: true,

    twoFactorSecret: user.twoFactorSecret,

    sessionVersion: user.sessionVersion,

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
  };
}

async function completeTotpLogin(
  user: LoginUser,
  code: string
): Promise<boolean> {
  if (!user.twoFactorSecret) {
    return false;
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
    await registerFailedAttempt(user.id);

    return false;
  }

  const updated =
    await prisma.user.updateMany({
      where: {
        AND: [
          getLoginConditions(user),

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
        twoFactorLastStep: timeStep,

        failedLoginAttempts: 0,

        lockedUntil: null,

        lastLoginAt: new Date(),
      },
    });

  return updated.count === 1;
}

async function completeRecoveryLogin(
  user: LoginUser,
  code: string
): Promise<boolean> {
  try {
    return await prisma.$transaction(
      async (tx) => {
        // Acquire the user's row lock and
        // verify the current account state.

        const updated =
          await tx.user.updateMany({
            where: getLoginConditions(user),

            data: {
              failedLoginAttempts: 0,

              lockedUntil: null,

              lastLoginAt: new Date(),
            },
          });

        if (updated.count !== 1) {
          return false;
        }

        // Consume the recovery code inside
        // the same database transaction.

        const consumed =
          await consumeRecoveryCode(
            tx,
            user.id,
            code
          );

        if (!consumed) {
          throw new InvalidRecoveryCodeError();
        }

        return true;
      }
    );
  } catch (error) {
    if (
      error instanceof InvalidRecoveryCodeError
    ) {
      await registerFailedAttempt(user.id);

      return false;
    }

    throw error;
  }
}

export async function completeLogin({
  user,
  method,
  code,
}: CompleteLoginOptions): Promise<boolean> {
  if (
    !user.isActive ||
    !user.twoFactorEnabled ||
    !user.twoFactorSecret
  ) {
    return false;
  }

  if (method === "recovery") {
    return completeRecoveryLogin(
      user,
      code
    );
  }

  return completeTotpLogin(
    user,
    code
  );
}