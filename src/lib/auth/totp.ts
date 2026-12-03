import "server-only";

import {
  generateSecret,
  generateURI,
  verify,
} from "otplib";

import QRCode from "qrcode";

const ISSUER = "MMS Fastigheter";

export function createTwoFactorSecret() {
  return generateSecret();
}

export async function createTwoFactorQRCode(
  email: string,
  secret: string
) {
  const uri = generateURI({
    issuer: ISSUER,
    label: email,
    secret,
  });

  return QRCode.toDataURL(uri, {
    width: 256,
    margin: 2,
    errorCorrectionLevel: "M",

    color: {
      dark: "#193c2f",
      light: "#ffffff",
    },
  });
}

export async function verifyTwoFactorToken(
  secret: string,
  token: string
): Promise<bigint | null> {
  if (!/^\d{6}$/.test(token)) {
    return null;
  }

  const result = await verify({
    secret,
    token,
    epochTolerance: 30,
  });

  if (
    !result.valid ||
    !("timeStep" in result) ||
    typeof result.timeStep !== "number"
  ) {
    return null;
  }

  return BigInt(result.timeStep);
}