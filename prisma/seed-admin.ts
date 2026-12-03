import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";

import {
  PrismaClient,
  UserRole,
} from "../src/generated/prisma/client";

config({ path: ".env.local" });

const {
  DATABASE_URL,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  ADMIN_NAME,
} = process.env;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is missing.");
}

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  throw new Error("Admin credentials are missing.");
}

if (
  ADMIN_PASSWORD.length < 16 ||
  Buffer.byteLength(ADMIN_PASSWORD, "utf8") > 72
) {
  throw new Error("Invalid admin password length.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: DATABASE_URL,
  }),
});

const email = ADMIN_EMAIL.trim().toLowerCase();
const password = ADMIN_PASSWORD;

async function main() {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    console.log("Administrator already exists.");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.create({
    data: {
      email,
      name: ADMIN_NAME || "Administrator",
      passwordHash,
      role: UserRole.ADMIN,
      isActive: true,
      twoFactorEnabled: false,
    },
  });

  console.log("Administrator created successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });