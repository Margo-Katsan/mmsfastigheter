import "server-only";

import { prisma } from "@/lib/prisma";
import { verifyPassword } from "./password";

const MAX_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000;

export async function registerFailedAttempt(
  userId: string
) {
  const user = await prisma.user.update({
    where: { id: userId },

    data: {
      failedLoginAttempts: {
        increment: 1,
      },
    },

    select: {
      failedLoginAttempts: true,
    },
  });

  if (user.failedLoginAttempts >= MAX_ATTEMPTS) {
    await prisma.user.update({
      where: { id: userId },

      data: {
        lockedUntil: new Date(Date.now() + LOCK_TIME),
      },
    });
  }
}

export async function verifyCredentials(
  email: string,
  password: string
) {
  const user = await prisma.user.findUnique({
    where: {
      email: email.trim().toLowerCase(),
    },
  });

  if (!user || !user.isActive) {
    return null;
  }

  if (
    user.lockedUntil &&
    user.lockedUntil.getTime() > Date.now()
  ) {
    return null;
  }

  if (user.lockedUntil) {
    await prisma.user.updateMany({
      where: {
        id: user.id,
        lockedUntil: user.lockedUntil,
      },

      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });
  }

  const valid = await verifyPassword(
    password,
    user.passwordHash
  );

  if (!valid) {
    await registerFailedAttempt(user.id);
    return null;
  }

  return user;
}