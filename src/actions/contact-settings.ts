"use server";

import {
  revalidatePath,
  updateTag,
} from "next/cache";

import {
  PUBLIC_CACHE_TAGS,
} from "@/lib/public/cache";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/session";

import {
  contactSettingsSchema,
} from "@/lib/validations/contact-settings";

import {
  formatPhoneHref,
} from "@/lib/validations/team";

import type {
  ContactSettingsActionState,
} from "@/types/contact-settings";

export async function updateContactSettings(
  _state: ContactSettingsActionState,
  formData: FormData
): Promise<ContactSettingsActionState> {
  await requireAdmin();

  const validation =
    contactSettingsSchema.safeParse({
      companyName:
        formData.get("companyName"),

      organisationNumber:
        formData.get("organisationNumber") ?? "",

      address:
        formData.get("address") ?? "",

      postalCode:
        formData.get("postalCode") ?? "",

      city:
        formData.get("city") ?? "",

      phone:
        formData.get("phone") ?? "",

      email:
        formData.get("email") ?? "",

      maintenanceEmail:
        formData.get("maintenanceEmail"),

      emergencyPhone:
        formData.get("emergencyPhone") ?? "",

      facebookUrl:
        formData.get("facebookUrl") ?? "",

      instagramUrl:
        formData.get("instagramUrl") ?? "",

      linkedinUrl:
        formData.get("linkedinUrl") ?? "",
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
        companyName: data.companyName,

        organisationNumber:
          data.organisationNumber
            ? data.organisationNumber.replace(
                /^(\d{6})-?(\d{4})$/,
                "$1-$2"
              )
            : null,

        address: data.address || null,

        postalCode:
          data.postalCode
            ? data.postalCode.replace(
                /^(\d{3})\s?(\d{2})$/,
                "$1 $2"
              )
            : null,

        city: data.city || null,

        phone: data.phone || null,

        phoneHref: data.phone
          ? formatPhoneHref(data.phone)
          : null,

        email: data.email || null,

        maintenanceEmail:
          data.maintenanceEmail,

        emergencyPhone:
          data.emergencyPhone || null,

        emergencyPhoneHref:
          data.emergencyPhone
            ? formatPhoneHref(
                data.emergencyPhone
              )
            : null,

        facebookUrl:
          data.facebookUrl || null,

        instagramUrl:
          data.instagramUrl || null,

        linkedinUrl:
          data.linkedinUrl || null,
      },
    });
  } catch (error) {
    console.error(
      "Contact settings update failed.",
      error
    );

    return {
      success: false,
      error:
        "Kontaktuppgifterna kunde inte sparas.",
    };
  }

  updateTag(PUBLIC_CACHE_TAGS.siteSettings);

revalidatePath("/admin/kontakt");
revalidatePath("/admin/installningar");

revalidatePath("/", "layout");

  return {
    success: true,
  };
}