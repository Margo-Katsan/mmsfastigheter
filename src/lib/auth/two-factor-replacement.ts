import "server-only";

import {
  createHash,
  randomBytes,
} from "node:crypto";

import type {
  Prisma,
} from "@/generated/prisma/client";

export const TWO_FACTOR_REPLACEMENT_TTL =
  10 * 60 * 1000;

export function createReplacementToken() {
  return randomBytes(32).toString("hex");
}

export function hashReplacementToken(
  token: string
): string {
  return createHash("sha256")
    .update(token, "utf8")
    .digest("hex");
}

export function isReplacementToken(
  token: string
): boolean {
  return /^[a-f0-9]{64}$/.test(token);
}

export function getReplacementExpiration():
  Date {
  return new Date(
    Date.now() +
      TWO_FACTOR_REPLACEMENT_TTL
  );
}

export function clearPendingTwoFactor():
  Prisma.UserUpdateManyMutationInput {
  return {
    twoFactorPendingSecret: null,

    twoFactorPendingExpiresAt: null,

    twoFactorPendingTokenHash: null,

    twoFactorPendingSessionVersion: null,
  };
}