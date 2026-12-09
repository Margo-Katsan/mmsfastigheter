import "server-only";

import {
  createHash,
  randomBytes,
} from "node:crypto";

import type { Prisma } from "@/generated/prisma/client";

export const RECOVERY_CODE_COUNT = 10;

const RECOVERY_CODE_BYTES = 16;

const RECOVERY_CODE_PATTERN = /^[A-F0-9]{32}$/;

export type GeneratedRecoveryCode = {
  code: string;
  codeHash: string;
};

/**
 * Normalize a recovery code.
 *
 * Accepts uppercase, lowercase,
 * spaces and hyphen separators.
 */
export function normalizeRecoveryCode(
  value: string
): string {
  return value
    .trim()
    .replace(/[\s-]/g, "")
    .toUpperCase();
}

/**
 * Check the recovery code format.
 */
export function isRecoveryCode(
  value: string
): boolean {
  return RECOVERY_CODE_PATTERN.test(
    normalizeRecoveryCode(value)
  );
}

/**
 * Format a recovery code for display.
 */
export function formatRecoveryCode(
  value: string
): string {
  const normalized =
    normalizeRecoveryCode(value);

  if (!RECOVERY_CODE_PATTERN.test(normalized)) {
    throw new Error(
      "Invalid recovery code format."
    );
  }

  return normalized
    .match(/.{4}/g)!
    .join("-");
}

/**
 * Hash a recovery code before database storage.
 */
export function hashRecoveryCode(
  value: string
): string {
  const normalized =
    normalizeRecoveryCode(value);

  if (!RECOVERY_CODE_PATTERN.test(normalized)) {
    throw new Error(
      "Invalid recovery code format."
    );
  }

  return createHash("sha256")
    .update(normalized, "utf8")
    .digest("hex");
}

/**
 * Generate one cryptographically secure code.
 */
export function generateRecoveryCode():
  GeneratedRecoveryCode {
  const rawCode = randomBytes(
    RECOVERY_CODE_BYTES
  )
    .toString("hex")
    .toUpperCase();

  return {
    code: formatRecoveryCode(rawCode),

    codeHash:
      hashRecoveryCode(rawCode),
  };
}

/**
 * Generate a unique batch of recovery codes.
 */
export function generateRecoveryCodes():
  GeneratedRecoveryCode[] {
  const codes: GeneratedRecoveryCode[] = [];

  const hashes = new Set<string>();

  while (codes.length < RECOVERY_CODE_COUNT) {
    const generated =
      generateRecoveryCode();

    if (hashes.has(generated.codeHash)) {
      continue;
    }

    hashes.add(generated.codeHash);

    codes.push(generated);
  }

  return codes;
}

/**
 * Replace all recovery codes for a user.
 *
 * Must be called inside a transaction,
 * after successful reauthentication
 * and acquisition of the user's row lock.
 */
export async function replaceRecoveryCodes(
  tx: Prisma.TransactionClient,
  userId: string
): Promise<string[]> {
  const generated =
    generateRecoveryCodes();

  await tx.recoveryCode.deleteMany({
    where: {
      userId,
    },
  });

  await tx.recoveryCode.createMany({
    data: generated.map((item) => ({
      userId,
      codeHash: item.codeHash,
    })),
  });

  return generated.map(
    (item) => item.code
  );
}

/**
 * Count unused recovery codes.
 */
export async function countRecoveryCodes(
  tx: Prisma.TransactionClient,
  userId: string
): Promise<number> {
  return tx.recoveryCode.count({
    where: {
      userId,
      usedAt: null,
    },
  });
}

/**
 * Atomically consume a recovery code.
 *
 * Must be called inside the same transaction
 * as the final authentication checks.
 */
export async function consumeRecoveryCode(
  tx: Prisma.TransactionClient,
  userId: string,
  value: string
): Promise<boolean> {
  if (!isRecoveryCode(value)) {
    return false;
  }

  const codeHash =
    hashRecoveryCode(value);

  const result =
    await tx.recoveryCode.updateMany({
      where: {
        userId,
        codeHash,
        usedAt: null,
      },

      data: {
        usedAt: new Date(),
      },
    });

  return result.count === 1;
}