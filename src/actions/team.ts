"use server";

import {
  revalidatePath,
  updateTag,
} from "next/cache";

import { redirect } from "next/navigation";

import {
  PUBLIC_CACHE_TAGS,
} from "@/lib/public/cache";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
  requireAdmin,
} from "@/lib/auth/session";

import { resolveImage } from "@/lib/media/resolve-image";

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

function revalidateTeamPages() {
  updateTag(PUBLIC_CACHE_TAGS.team);
  updateTag(PUBLIC_CACHE_TAGS.siteSettings);

  revalidatePath("/admin");
  revalidatePath("/admin/medarbetare");
  revalidatePath("/admin/media");
  revalidatePath("/admin/installningar");

  revalidatePath("/", "layout");
}

function isDuplicateSlug(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

function handleTeamError(
  error: unknown,
  fallbackMessage: string
): TeamActionState {
  if (
    error instanceof Error &&
    error.message === "INVALID_MEDIA_IMAGE"
  ) {
    return {
      error: "Den valda bilden finns inte.",

      errors: {
        imageUrl: ["Välj en annan bild."],
      },
    };
  }

  if (isDuplicateSlug(error)) {
    return {
      error:
        "En medarbetare med detta namn finns redan.",

      errors: {
        name: ["Ange ett annat namn."],
      },
    };
  }

  if (
    error instanceof Error &&
    error.message === "TEAM_MEMBER_NOT_FOUND"
  ) {
    return {
      error: "Medarbetaren finns inte.",
    };
  }

  console.error("Team member operation failed.");

  return {
    error: fallbackMessage,
  };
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

  const slug = createSlug(data.name);

  if (!slug) {
    return {
      error: "Ange ett giltigt namn.",

      errors: {
        name: ["Ange ett giltigt namn."],
      },
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const selectedImage = await resolveImage(
        tx,
        data.imageUrl,
        teamImageOptions
      );

      await tx.teamMember.create({
        data: {
          slug,

          name: data.name,
          role: data.role,

          description:
            data.description || null,

          phone: data.phone || null,

          phoneHref: data.phone
            ? formatPhoneHref(data.phone)
            : null,

          email: data.email || null,

          imageUrl:
            selectedImage?.url ?? null,

          imageKey:
            selectedImage?.storageKey ?? null,

          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      });
    });
  } catch (error) {
    return handleTeamError(
      error,
      "Medarbetaren kunde inte skapas."
    );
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
    await prisma.$transaction(async (tx) => {
      const existing =
        await tx.teamMember.findUnique({
          where: {
            id,
          },

          select: {
            imageUrl: true,
          },
        });

      if (!existing) {
        throw new Error(
          "TEAM_MEMBER_NOT_FOUND"
        );
      }

      const selectedImage = await resolveImage(
        tx,
        data.imageUrl,
        teamImageOptions,
        existing.imageUrl
      );

      await tx.teamMember.update({
        where: {
          id,
        },

        data: {
          name: data.name,
          role: data.role,

          description:
            data.description || null,

          phone: data.phone || null,

          phoneHref: data.phone
            ? formatPhoneHref(data.phone)
            : null,

          email: data.email || null,

          imageUrl:
            selectedImage?.url ?? null,

          imageKey:
            selectedImage?.storageKey ?? null,

          sortOrder: data.sortOrder,
          isActive: data.isActive,
        },
      });
    });
  } catch (error) {
    return handleTeamError(
      error,
      "Medarbetaren kunde inte uppdateras."
    );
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
  } catch (error) {
    return handleTeamError(
      error,
      "Medarbetaren kunde inte tas bort."
    );
  }

  revalidateTeamPages();

  redirect("/admin/medarbetare");
}