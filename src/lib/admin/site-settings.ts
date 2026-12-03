import "server-only";

import { prisma } from "@/lib/prisma";

import {
  requireAdmin,
} from "@/lib/auth/session";

import type {
  SiteSettingsData,
} from "@/types/site-settings";

export async function getSiteSettings():
  Promise<SiteSettingsData | null> {
  await requireAdmin();

  const settings = await prisma.siteSettings.findUnique({
    where: {
      id: "main",
    },

    select: {
      companyName: true,

      description: true,
      development: true,

      established: true,
      region: true,
      propertyArea: true,

      updatedAt: true,
    },
  });

  if (!settings) {
    return null;
  }

  return {
    ...settings,

    development: settings.development ?? "",
  };
}