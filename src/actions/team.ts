"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
  requireAdmin,
} from "@/lib/auth/session";

import { createSlug } from "@/lib/validations/property";

import {
  teamSchema,
  formatPhoneHref,
} from "@/lib/validations/team";

import {
  teamImageOptions,
} from "@/data/admin-team-options";

import type {
  TeamActionState,
} from "@/types/admin-team";

function parseTeamForm(formData: FormData) {
  return teamSchema.safeParse({
    name: formData.get("name"),

    role: formData.get("role"),

    description:
      formData.get("description") ?? "",

    phone:
      formData.get("phone") ?? "",

    email:
      formData.get("email") ?? "",

    imageUrl:
      formData.get("imageUrl") ?? "",

    sortOrder:
      formData.get("sortOrder") ?? "0",

    isActive:
      formData.get("isActive") === "on",
  });
}

function isAllowedImage(
  imageUrl: string,
  currentImage?: string | null
) {
  return (
    imageUrl === currentImage ||
    teamImageOptions.some(
      (option) => option.value === imageUrl
    )
  );
}

function revalidateTeamPages() {
  revalidatePath("/admin");

  revalidatePath("/admin/medarbetare");

  // Public pages will use these updates
  // after database integration.
  revalidatePath("/", "layout");
}

export async function createTeamMember(
  _state: TeamActionState,
  formData: FormData
): Promise<TeamActionState> {
  await requireUser();

  const validation = parseTeamForm(formData);

  if (!validation.success) {
    return {
      error: "Kontrollera formuläret.",
      errors:
        validation.error.flatten().fieldErrors,
    };
  }

  const data = validation.data;

  if (!isAllowedImage(data.imageUrl)) {
    return {
      error: "Välj en giltig bild.",
    };
  }

  const slug = createSlug(data.name);

  if (!slug) {
    return {
      error: "Ange ett giltigt namn.",
    };
  }

  try {
    await prisma.teamMember.create({
      data: {
        slug,

        name: data.name,
        role: data.role,

        description: data.description || null,

        phone: data.phone || null,

        phoneHref: data.phone
          ? formatPhoneHref(data.phone)
          : null,

        email: data.email || null,

        imageUrl: data.imageUrl || null,

        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        error: "En medarbetare med detta namn finns redan.",
      };
    }

    console.error("Team member creation failed.");

    return {
      error: "Medarbetaren kunde inte skapas.",
    };
  }

  revalidateTeamPages();

  redirect("/admin/medarbetare");
}

export async function updateTeamMember(
  id: string,
  _state: TeamActionState,
  formData: FormData
): Promise<TeamActionState> {
  await requireUser();

  const validation = parseTeamForm(formData);

  if (!validation.success) {
    return {
      error: "Kontrollera formuläret.",
      errors:
        validation.error.flatten().fieldErrors,
    };
  }

  const data = validation.data;

  try {
    const existing = await prisma.teamMember.findUnique({
      where: {
        id,
      },

      select: {
        imageUrl: true,
        imageKey: true,
      },
    });

    if (!existing) {
      return {
        error: "Medarbetaren finns inte.",
      };
    }

    if (
      !isAllowedImage(
        data.imageUrl,
        existing.imageUrl
      )
    ) {
      return {
        error: "Välj en giltig bild.",
      };
    }

    await prisma.teamMember.update({
      where: {
        id,
      },

      data: {
        name: data.name,
        role: data.role,

        description: data.description || null,

        phone: data.phone || null,

        phoneHref: data.phone
          ? formatPhoneHref(data.phone)
          : null,

        email: data.email || null,

        imageUrl: data.imageUrl || null,

        imageKey:
          existing.imageUrl === data.imageUrl
            ? existing.imageKey
            : null,

        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });
  } catch {
    console.error("Team member update failed.");

    return {
      error: "Medarbetaren kunde inte uppdateras.",
    };
  }

  revalidateTeamPages();

  redirect("/admin/medarbetare");
}

export async function deleteTeamMember(
  id: string,
  _state: TeamActionState,
  formData: FormData
): Promise<TeamActionState> {
  await requireAdmin();

  if (formData.get("confirmation") !== "DELETE") {
    return {
      error: "Bekräfta borttagningen.",
    };
  }

  try {
    await prisma.teamMember.delete({
      where: {
        id,
      },
    });
  } catch {
    return {
      error: "Medarbetaren kunde inte tas bort.",
    };
  }

  revalidateTeamPages();

  redirect("/admin/medarbetare");
}