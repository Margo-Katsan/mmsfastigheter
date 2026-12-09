import "server-only";

import { prisma } from "@/lib/prisma";

import { verifyPassword } from "./password";

const MAX_ATTEMPTS = 5;

const LOCK_TIME = 15 * 60 * 1000;

type LockedUser = {
  id: string;
  isActive: boolean;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
};

export async function registerFailedAttempt(
  userId: string
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const [user] =
      await tx.$queryRaw<LockedUser[]>`
        SELECT
          "id",
          "isActive",
          "failedLoginAttempts",
          "lockedUntil"
        FROM "User"
        WHERE "id" = ${userId}
        FOR UPDATE
      `;

    if (!user || !user.isActive) {
      return;
    }

    const now = new Date();

    // Do not extend an existing active lock.
    if (
      user.lockedUntil &&
      user.lockedUntil.getTime() > now.getTime()
    ) {
      return;
    }

    // Reset the counter after an expired lock.
    const previousAttempts =
      user.lockedUntil
        ? 0
        : user.failedLoginAttempts;

    const failedLoginAttempts =
      Math.min(
        previousAttempts + 1,
        MAX_ATTEMPTS
      );

    const lockedUntil =
      failedLoginAttempts >= MAX_ATTEMPTS
        ? new Date(
            now.getTime() + LOCK_TIME
          )
        : null;

    await tx.user.update({
      where: {
        id: user.id,
      },

      data: {
        failedLoginAttempts,
        lockedUntil,
      },
    });
  });
}

export async function verifyCredentials(
  email: string,
  password: string
) {
  const normalizedEmail =
    email.trim().toLowerCase();

  const user =
    await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

  if (!user || !user.isActive) {
    return null;
  }

  const now = new Date();

  if (
    user.lockedUntil &&
    user.lockedUntil.getTime() > now.getTime()
  ) {
    return null;
  }

  if (user.lockedUntil) {
    await prisma.user.updateMany({
      where: {
        id: user.id,

        isActive: true,

        sessionVersion:
          user.sessionVersion,

        passwordHash:
          user.passwordHash,

        lockedUntil: {
          lte: now,
        },
      },

      data: {
        failedLoginAttempts: 0,

        lockedUntil: null,
      },
    });
  }

  const valid =
    await verifyPassword(
      password,
      user.passwordHash
    );

  if (!valid) {
    await registerFailedAttempt(
      user.id
    );

    return null;
  }

  // Verify that the account has not changed
  // while the password was being checked.

  const currentUser =
    await prisma.user.findFirst({
      where: {
        id: user.id,

        isActive: true,

        passwordHash:
          user.passwordHash,

        sessionVersion:
          user.sessionVersion,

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
    });

  return currentUser;
}