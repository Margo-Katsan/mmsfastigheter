"use server";

import {
  revalidatePath,
  updateTag,
} from "next/cache";

import {
  PUBLIC_CACHE_TAGS,
} from "@/lib/public/cache";

import { prisma } from "@/lib/prisma";

import {
  requireAdmin,
} from "@/lib/auth/session";

import {
  siteSettingsSchema,
} from "@/lib/validations/site-settings";

import type {
  SiteSettingsActionState,
} from "@/types/site-settings";

export async function updateSiteSettings(
  _state: SiteSettingsActionState,
  formData: FormData
): Promise<SiteSettingsActionState> {
  await requireAdmin();

  const validation =
    siteSettingsSchema.safeParse({
      established:
        formData.get("established"),

      region:
        formData.get("region"),

      propertyArea:
        formData.get("propertyArea"),

      description:
        formData.get("description"),

      development:
        formData.get("development"),
    });

  if (!validation.success) {
    return {
      success: false,

      error: "Kontrollera formuläret.",

      errors:
        validation.error.flatten().fieldErrors,
    };
  }

  const data = validation.data;

  try {
    await prisma.siteSettings.update({
      where: {
        id: "main",
      },

      data: {
        established: data.established,

        region: data.region,

        propertyArea: data.propertyArea,

        description: data.description,

        development: data.development,
      },
    });
  } catch (error) {
    console.error(
      "Site settings update failed.",
      error
    );

    return {
      success: false,

      error:
        "Inställningarna kunde inte sparas.",
    };
  }

  updateTag(PUBLIC_CACHE_TAGS.siteSettings);

  revalidatePath("/admin");
  revalidatePath("/admin/installningar");
  revalidatePath("/admin/kontakt");

  revalidatePath("/", "layout");

  return {
    success: true,

    message: "Inställningarna har sparats.",
  };
}