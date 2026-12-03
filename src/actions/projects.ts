"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
  requireAdmin,
} from "@/lib/auth/session";

import { createSlug } from "@/lib/validations/property";
import { projectSchema } from "@/lib/validations/project";

import type {
  ProjectActionState,
} from "@/types/admin-project";

function parseProjectForm(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  const location = String(formData.get("location") ?? "");
  const slug = String(formData.get("slug") ?? "");

  return projectSchema.safeParse({
    title,

    slug: createSlug(
      slug || `${title}-${location}`
    ),

    location,

    type: formData.get("type"),

    publicationStatus:
      formData.get("publicationStatus"),

    description: formData.get("description"),

    contactText:
      formData.get("contactText") ?? "",

    ctaLabel:
      formData.get("ctaLabel") ?? "",

    area: formData.get("area") ?? "",

    apartments:
      formData.get("apartments") ?? "",

    apartmentsApproximate:
      formData.get("apartmentsApproximate") === "on",

    featured:
      formData.get("featured") === "on",

    sortOrder:
      formData.get("sortOrder") ?? "0",

    image:
      formData.get("image") ?? "",
  });
}

function revalidateProjectPages() {
  revalidatePath("/admin");
  revalidatePath("/admin/projekt");
  revalidatePath("/projekt");
  revalidatePath("/projekt/[slug]", "page");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
}

function isDuplicateSlug(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function createProject(
  _state: ProjectActionState,
  formData: FormData
): Promise<ProjectActionState> {
  await requireUser();

  const validation = parseProjectForm(formData);

  if (!validation.success) {
    return {
      error: "Kontrollera formuläret.",
      errors:
        validation.error.flatten().fieldErrors,
    };
  }

  const { image, ...data } = validation.data;

  try {
    await prisma.property.create({
      data: {
        ...data,

        kind: "PROJECT",
        status: "PROJECT",

        locationSlug: createSlug(data.location),

        contactText: data.contactText || null,
        ctaLabel: data.ctaLabel || null,

        apartmentsApproximate:
          data.apartments !== null &&
          data.apartmentsApproximate,

        publishedAt:
          data.publicationStatus === "PUBLISHED"
            ? new Date()
            : null,

        images: image
          ? {
              create: {
                url: image,
                alt: `${data.title} – ${data.location}`,
                isPrimary: true,
                sortOrder: 0,
              },
            }
          : undefined,
      },
    });
  } catch (error) {
    if (isDuplicateSlug(error)) {
      return {
        error: "Webbadressen används redan.",
        errors: {
          slug: ["Välj en annan webbadress."],
        },
      };
    }

    console.error("Project creation failed.");

    return {
      error: "Projektet kunde inte skapas.",
    };
  }

  revalidateProjectPages();

  redirect("/admin/projekt");
}

export async function updateProject(
  id: string,
  _state: ProjectActionState,
  formData: FormData
): Promise<ProjectActionState> {
  await requireUser();

  const validation = parseProjectForm(formData);

  if (!validation.success) {
    return {
      error: "Kontrollera formuläret.",
      errors:
        validation.error.flatten().fieldErrors,
    };
  }

  const { image, ...data } = validation.data;

  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.property.findFirst({
        where: {
          id,
          kind: "PROJECT",
        },
      });

      if (!existing) {
        throw new Error("Project not found.");
      }

      await tx.property.update({
        where: {
          id,
          kind: "PROJECT",
        },

        data: {
          ...data,

          status: "PROJECT",

          locationSlug: createSlug(data.location),

          contactText: data.contactText || null,
          ctaLabel: data.ctaLabel || null,

          apartmentsApproximate:
            data.apartments !== null &&
            data.apartmentsApproximate,

          publishedAt:
            data.publicationStatus === "PUBLISHED"
              ? existing.publishedAt ?? new Date()
              : null,
        },
      });

      const primaryImage =
        await tx.propertyImage.findFirst({
          where: {
            propertyId: id,
          },

          orderBy: [
            { isPrimary: "desc" },
            { sortOrder: "asc" },
            { id: "asc" },
          ],
        });

      if (image && primaryImage) {
        await tx.propertyImage.update({
          where: {
            id: primaryImage.id,
          },

          data: {
            url: image,
            alt: `${data.title} – ${data.location}`,
            isPrimary: true,

            storageKey:
              primaryImage.url === image
                ? primaryImage.storageKey
                : null,
          },
        });

        await tx.propertyImage.updateMany({
          where: {
            propertyId: id,
            id: {
              not: primaryImage.id,
            },
          },

          data: {
            isPrimary: false,
          },
        });
      } else if (image) {
        await tx.propertyImage.create({
          data: {
            propertyId: id,
            url: image,
            alt: `${data.title} – ${data.location}`,
            isPrimary: true,
            sortOrder: 0,
          },
        });
      } else if (primaryImage) {
        await tx.propertyImage.delete({
          where: {
            id: primaryImage.id,
          },
        });
      }
    });
  } catch (error) {
    if (isDuplicateSlug(error)) {
      return {
        error: "Webbadressen används redan.",
        errors: {
          slug: ["Välj en annan webbadress."],
        },
      };
    }

    console.error("Project update failed.");

    return {
      error: "Projektet kunde inte uppdateras.",
    };
  }

  revalidateProjectPages();

  redirect("/admin/projekt");
}

export async function deleteProject(
  id: string,
  _state: ProjectActionState,
  formData: FormData
): Promise<ProjectActionState> {
  await requireAdmin();

  if (formData.get("confirmation") !== "DELETE") {
    return {
      error: "Bekräfta borttagningen.",
    };
  }

  try {
    await prisma.property.delete({
      where: {
        id,
        kind: "PROJECT",
      },
    });
  } catch {
    return {
      error: "Projektet kunde inte tas bort.",
    };
  }

  revalidateProjectPages();

  redirect("/admin/projekt");
}