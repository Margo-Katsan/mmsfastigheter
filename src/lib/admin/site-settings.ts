import "server-only";

import { prisma } from "@/lib/prisma";

import {
  requireAdmin,
} from "@/lib/auth/session";

import type {
  SiteSettingsData,
  ProjectContactOption,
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

      projectContactId: true,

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

export async function getProjectContactOptions(
  currentContactId: string | null = null
): Promise<ProjectContactOption[]> {
  await requireAdmin();

  const members = await prisma.teamMember.findMany({
    where: {
      OR: [
        {
          isActive: true,
        },

        ...(currentContactId
          ? [
              {
                id: currentContactId,
              },
            ]
          : []),
      ],
    },

    orderBy: [
      {
        sortOrder: "asc",
      },
      {
        name: "asc",
      },
      {
        id: "asc",
      },
    ],

    select: {
      id: true,
      name: true,
      role: true,

      phone: true,
      phoneHref: true,
      email: true,

      imageUrl: true,

      isActive: true,
    },
  });

  return members;
}