/*
  Warnings:

  - You are about to drop the column `generalEmail` on the `SiteSettings` table. All the data in the column will be lost.
  - You are about to drop the column `generalPhone` on the `SiteSettings` table. All the data in the column will be lost.
  - You are about to drop the column `organizationNumber` on the `SiteSettings` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "SiteSettings" DROP COLUMN "generalEmail",
DROP COLUMN "generalPhone",
DROP COLUMN "organizationNumber",
ADD COLUMN     "email" TEXT,
ADD COLUMN     "emergencyPhoneHref" TEXT,
ADD COLUMN     "organisationNumber" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "phoneHref" TEXT,
ALTER COLUMN "development" DROP NOT NULL;
