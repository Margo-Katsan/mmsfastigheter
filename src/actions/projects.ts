"use server";

import {
  revalidatePath,
  updateTag,
} from "next/cache";

import {
  PUBLIC_CACHE_TAGS,
} from "@/lib/public/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
  requireAdmin,
} from "@/lib/auth/session";

import { resolveImage } from "@/lib/media/resolve-image";

import {
  projectImageOptions,
} from "@/data/admin-project-options";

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
  updateTag(PUBLIC_CACHE_TAGS.projects);

  revalidatePath("/admin");
  revalidatePath("/admin/projekt");
  revalidatePath("/admin/media");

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

function handleProjectError(
  error: unknown,
  fallbackMessage: string
): ProjectActionState {
  if (
    error instanceof Error &&
    error.message === "INVALID_MEDIA_IMAGE"
  ) {
    return {
      error: "Den valda bilden finns inte.",
      errors: {
        image: ["Välj en annan bild."],
      },
    };
  }

  if (isDuplicateSlug(error)) {
    return {
      error: "Webbadressen används redan.",
      errors: {
        slug: ["Välj en annan webbadress."],
      },
    };
  }

  if (
    error instanceof Error &&
    error.message === "PROJECT_NOT_FOUND"
  ) {
    return {
      error: "Projektet finns inte.",
    };
  }

  console.error("Project operation failed.");

  return {
    error: fallbackMessage,
  };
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
    await prisma.$transaction(async (tx) => {
      const selectedImage = await resolveImage(
        tx,
        image,
        projectImageOptions
      );

      await tx.property.create({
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

          images: selectedImage
            ? {
                create: {
                  url: selectedImage.url,

                  storageKey:
                    selectedImage.storageKey,

                  alt:
                    selectedImage.alt ||
                    `${data.title} – ${data.location}`,

                  isPrimary: true,
                  sortOrder: 0,
                },
              }
            : undefined,
        },
      });
    });
  } catch (error) {
    return handleProjectError(
      error,
      "Projektet kunde inte skapas."
    );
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
        throw new Error("PROJECT_NOT_FOUND");
      }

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

      const selectedImage = await resolveImage(
        tx,
        image,
        projectImageOptions,
        primaryImage?.url
      );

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

      if (selectedImage) {
        const imageData = {
          url: selectedImage.url,

          storageKey:
            selectedImage.storageKey,

          alt:
            selectedImage.alt ||
            `${data.title} – ${data.location}`,

          isPrimary: true,
        };

        if (primaryImage) {
          await tx.propertyImage.update({
            where: {
              id: primaryImage.id,
            },

            data: imageData,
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
        } else {
          await tx.propertyImage.create({
            data: {
              propertyId: id,
              ...imageData,
              sortOrder: 0,
            },
          });
        }
      } else if (primaryImage) {
        await tx.propertyImage.delete({
          where: {
            id: primaryImage.id,
          },
        });
      }
    });
  } catch (error) {
    return handleProjectError(
      error,
      "Projektet kunde inte uppdateras."
    );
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
  } catch (error) {
    return handleProjectError(
      error,
      "Projektet kunde inte tas bort."
    );
  }

  revalidateProjectPages();

  redirect("/admin/projekt");
}