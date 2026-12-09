import {
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

export const ENROLLMENT_CODE_TTL =
  24 * 60 * 60 * 1000;

const ENROLLMENT_CODE_PATTERN =
  /^[A-F0-9]{32}$/;

export function normalizeEnrollmentCode(
  value: string
): string {
  return value
    .trim()
    .replace(/[\s-]/g, "")
    .toUpperCase();
}

export function isEnrollmentCode(
  value: string
): boolean {
  return ENROLLMENT_CODE_PATTERN.test(
    normalizeEnrollmentCode(value)
  );
}

export function hashEnrollmentCode(
  value: string
): string {
  const normalized =
    normalizeEnrollmentCode(value);

  if (
    !ENROLLMENT_CODE_PATTERN.test(normalized)
  ) {
    throw new Error(
      "Invalid enrollment code."
    );
  }

  return createHash("sha256")
    .update(normalized, "utf8")
    .digest("hex");
}

export function verifyEnrollmentCode(
  value: string,
  expectedHash: string
): boolean {
  if (
    !isEnrollmentCode(value) ||
    !/^[a-f0-9]{64}$/.test(expectedHash)
  ) {
    return false;
  }

  const actualHash =
    hashEnrollmentCode(value);

  return timingSafeEqual(
    Buffer.from(actualHash, "hex"),
    Buffer.from(expectedHash, "hex")
  );
}

export function generateEnrollmentCode() {
  const rawCode = randomBytes(16)
    .toString("hex")
    .toUpperCase();

  const code =
    rawCode.match(/.{4}/g)!.join("-");

  return {
    code,

    codeHash:
      hashEnrollmentCode(rawCode),

    expiresAt: new Date(
      Date.now() + ENROLLMENT_CODE_TTL
    ),
  };
}