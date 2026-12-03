import "server-only";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/session";

import type {
  ContactSettings,
} from "@/types/contact-settings";

export async function getContactSettings():
  Promise<ContactSettings | null> {
  await requireAdmin();

  return prisma.siteSettings.findUnique({
    where: {
      id: "main",
    },

    select: {
      companyName: true,

      organisationNumber: true,
      address: true,
      postalCode: true,
      city: true,

      phone: true,
      email: true,

      maintenanceEmail: true,
      emergencyPhone: true,

      facebookUrl: true,
      instagramUrl: true,
      linkedinUrl: true,

      updatedAt: true,
    },
  });
}