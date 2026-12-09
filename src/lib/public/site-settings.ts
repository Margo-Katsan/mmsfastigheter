import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { prisma } from "@/lib/prisma";

import type {
  PublicSiteSettings,
} from "@/types/public";

import {
  PUBLIC_CACHE_TAGS,
} from "./cache";

export async function getPublicSiteSettings():
  Promise<PublicSiteSettings | null> {
  "use cache";

  cacheTag(PUBLIC_CACHE_TAGS.siteSettings);

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 3600,
  });

  return prisma.siteSettings.findUnique({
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

      organisationNumber: true,

      address: true,
      postalCode: true,
      city: true,

      phone: true,
      phoneHref: true,
      email: true,

      maintenanceEmail: true,
      emergencyPhone: true,
      emergencyPhoneHref: true,

      facebookUrl: true,
      instagramUrl: true,
      linkedinUrl: true,

      projectContactId: true,

      updatedAt: true,
    },
  });
}