import "server-only";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
} from "@/lib/auth/session";

import type {
  SecurityData,
} from "@/types/security";

export async function getSecurityData():
  Promise<SecurityData> {
  const user = await requireUser();

  const [total, unused] =
    await prisma.$transaction([
      prisma.recoveryCode.count({
        where: {
          userId: user.id,
        },
      }),

      prisma.recoveryCode.count({
        where: {
          userId: user.id,
          usedAt: null,
        },
      }),
    ], {
      isolationLevel: "RepeatableRead",
    });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,

      twoFactorEnabled:
        user.twoFactorEnabled,
    },

    recoveryCodes: {
      total,
      unused,
      used: total - unused,
    },
  };
}