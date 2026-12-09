import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";

import {
  PrismaClient,
  UserRole,
} from "../src/generated/prisma/client";

import {
  generateEnrollmentCode,
} from "../src/lib/auth/enrollment-code";

config({ path: ".env.local" });

const {
  DATABASE_URL,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  ADMIN_NAME,
} = process.env;

const reissueEnrollment =
  process.argv.includes("--reissue-enrollment");

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is missing.");
}

if (!ADMIN_EMAIL) {
  throw new Error("ADMIN_EMAIL is missing.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: DATABASE_URL,
  }),
});

const email = ADMIN_EMAIL.trim().toLowerCase();

function printEnrollmentCode(
  code: string,
  expiresAt: Date
) {
  console.log("");
  console.log("====================================");
  console.log("MMS Fastigheter - Account activation");
  console.log("====================================");
  console.log(`Email: ${email}`);
  console.log(`Activation code: ${code}`);
  console.log(`Expires at: ${expiresAt.toISOString()}`);
  console.log("");
  console.log("Store this code securely.");
  console.log("It must not be shared publicly.");
  console.log("====================================");
}

async function main() {
  const existingUser =
    await prisma.user.findUnique({
      where: { email },
    });

  if (existingUser) {
    if (!reissueEnrollment) {
      console.log("Administrator already exists.");
      return;
    }

    if (
      !existingUser.isActive ||
      existingUser.twoFactorEnabled
    ) {
      throw new Error(
        "Enrollment cannot be reissued for this account."
      );
    }

    const enrollment =
      generateEnrollmentCode();

    const updated =
      await prisma.user.updateMany({
        where: {
          id: existingUser.id,
          isActive: true,
          twoFactorEnabled: false,
          sessionVersion:
            existingUser.sessionVersion,
        },

        data: {
          twoFactorEnrollmentCodeHash:
            enrollment.codeHash,

          twoFactorEnrollmentExpiresAt:
            enrollment.expiresAt,

          twoFactorSecret: null,
          twoFactorLastStep: null,

          twoFactorPendingSecret: null,
          twoFactorPendingExpiresAt: null,
          twoFactorPendingTokenHash: null,
          twoFactorPendingSessionVersion: null,

          failedLoginAttempts: 0,
          lockedUntil: null,

          sessionVersion: {
            increment: 1,
          },
        },
      });

    if (updated.count !== 1) {
      throw new Error(
        "Account state has changed."
      );
    }

    console.log("Activation code reissued.");

    printEnrollmentCode(
      enrollment.code,
      enrollment.expiresAt
    );

    return;
  }

  if (reissueEnrollment) {
    throw new Error("Account does not exist.");
  }

  if (!ADMIN_PASSWORD) {
    throw new Error("ADMIN_PASSWORD is missing.");
  }

  if (
    ADMIN_PASSWORD.length < 16 ||
    Buffer.byteLength(
      ADMIN_PASSWORD,
      "utf8"
    ) > 72
  ) {
    throw new Error(
      "Invalid admin password length."
    );
  }

  const passwordHash =
    await bcrypt.hash(
      ADMIN_PASSWORD,
      12
    );

  const enrollment =
    generateEnrollmentCode();

  await prisma.user.create({
    data: {
      email,

      name:
        ADMIN_NAME || "Administrator",

      passwordHash,

      role: UserRole.ADMIN,

      isActive: true,

      twoFactorEnabled: false,

      twoFactorEnrollmentCodeHash:
        enrollment.codeHash,

      twoFactorEnrollmentExpiresAt:
        enrollment.expiresAt,
    },
  });

  console.log(
    "Administrator created successfully."
  );

  printEnrollmentCode(
    enrollment.code,
    enrollment.expiresAt
  );
}

main()
  .catch(() => {
    console.error(
      "Administrator setup failed."
    );

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });