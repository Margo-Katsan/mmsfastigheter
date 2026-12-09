-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "projectContactId" TEXT;

-- CreateIndex
CREATE INDEX "SiteSettings_projectContactId_idx" ON "SiteSettings"("projectContactId");

-- AddForeignKey
ALTER TABLE "SiteSettings" ADD CONSTRAINT "SiteSettings_projectContactId_fkey" FOREIGN KEY ("projectContactId") REFERENCES "TeamMember"("id") ON DELETE SET NULL ON UPDATE CASCADE;
