-- AlterTable
ALTER TABLE "User" ADD COLUMN     "twoFactorEnrollmentCodeHash" TEXT,
ADD COLUMN     "twoFactorEnrollmentExpiresAt" TIMESTAMP(3);
