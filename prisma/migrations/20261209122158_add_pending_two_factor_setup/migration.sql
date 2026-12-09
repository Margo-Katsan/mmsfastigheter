-- AlterTable
ALTER TABLE "User" ADD COLUMN     "twoFactorPendingExpiresAt" TIMESTAMP(3),
ADD COLUMN     "twoFactorPendingSecret" TEXT,
ADD COLUMN     "twoFactorPendingSessionVersion" INTEGER,
ADD COLUMN     "twoFactorPendingTokenHash" TEXT;
