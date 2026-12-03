import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from "node:crypto";

const ALGORITHM = "aes-256-gcm";

function getEncryptionKey(): Buffer {
  const value = process.env.TWO_FACTOR_ENCRYPTION_KEY;

  if (!value) {
    throw new Error(
      "TWO_FACTOR_ENCRYPTION_KEY is missing."
    );
  }

  const key = Buffer.from(value, "base64");

  if (key.length !== 32) {
    throw new Error("Invalid encryption key length.");
  }

  return key;
}

export function encryptSecret(secret: string): string {
  const iv = randomBytes(12);

  const cipher = createCipheriv(
    ALGORITHM,
    getEncryptionKey(),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(secret, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64"),
    authTag.toString("base64"),
    encrypted.toString("base64"),
  ].join(".");
}

export function decryptSecret(value: string): string {
  const parts = value.split(".");

  if (parts.length !== 3) {
    throw new Error("Invalid encrypted secret.");
  }

  const [iv, authTag, encrypted] = parts;

  const decipher = createDecipheriv(
    ALGORITHM,
    getEncryptionKey(),
    Buffer.from(iv, "base64")
  );

  decipher.setAuthTag(
    Buffer.from(authTag, "base64")
  );

  return Buffer.concat([
    decipher.update(
      Buffer.from(encrypted, "base64")
    ),
    decipher.final(),
  ]).toString("utf8");
}