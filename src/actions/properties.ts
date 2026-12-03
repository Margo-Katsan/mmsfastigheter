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
  propertyImageOptions,
} from "@/data/admin-property-options";

import {
  propertySchema,
  createSlug,
} from "@/lib/validations/property";

import type {
  PropertyActionState,
} from "@/types/admin-property";

function parseFormData(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  const location = String(formData.get("location") ?? "");
  const slug = String(formData.get("slug") ?? "");

  return propertySchema.safeParse({
    title,

    slug: createSlug(
      slug || `${title}-${location}`
    ),

    location,

    type: formData.get("type"),
    status: formData.get("status"),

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

    featured:
      formData.get("featured") === "on",

    sortOrder:
      formData.get("sortOrder") ?? "0",

    image:
      formData.get("image") ?? "",
  });
}

function revalidatePropertyPages() {
  updateTag(PUBLIC_CACHE_TAGS.properties);

  revalidatePath("/admin");
  revalidatePath("/admin/fastigheter");
  revalidatePath("/admin/media");

  revalidatePath("/fastigheter");
  revalidatePath("/fastigheter/[slug]", "page");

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

function handlePropertyError(
  error: unknown,
  fallbackMessage: string
): PropertyActionState {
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
    error.message === "PROPERTY_NOT_FOUND"
  ) {
    return {
      error: "Fastigheten finns inte.",
    };
  }

  console.error("Property operation failed.");

  return {
    error: fallbackMessage,
  };
}

export async function createProperty(
  _state: PropertyActionState,
  formData: FormData
): Promise<PropertyActionState> {
  await requireUser();

  const validation = parseFormData(formData);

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
        propertyImageOptions
      );

      await tx.property.create({
        data: {
          ...data,

          kind: "PROPERTY",

          locationSlug: createSlug(data.location),

          contactText: data.contactText || null,
          ctaLabel: data.ctaLabel || null,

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
    return handlePropertyError(
      error,
      "Fastigheten kunde inte skapas."
    );
  }

  revalidatePropertyPages();

  redirect("/admin/fastigheter");
}

export async function updateProperty(
  id: string,
  _state: PropertyActionState,
  formData: FormData
): Promise<PropertyActionState> {
  await requireUser();

  const validation = parseFormData(formData);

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
          kind: "PROPERTY",
        },
      });

      if (!existing) {
        throw new Error("PROPERTY_NOT_FOUND");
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
        propertyImageOptions,
        primaryImage?.url
      );

      await tx.property.update({
        where: {
          id,
          kind: "PROPERTY",
        },

        data: {
          ...data,

          locationSlug: createSlug(data.location),

          contactText: data.contactText || null,
          ctaLabel: data.ctaLabel || null,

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
    return handlePropertyError(
      error,
      "Fastigheten kunde inte uppdateras."
    );
  }

  revalidatePropertyPages();

  redirect("/admin/fastigheter");
}

export async function deleteProperty(
  id: string,
  _state: PropertyActionState,
  formData: FormData
): Promise<PropertyActionState> {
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
        kind: "PROPERTY",
      },
    });
  } catch (error) {
    return handlePropertyError(
      error,
      "Fastigheten kunde inte tas bort."
    );
  }

  revalidatePropertyPages();

  return {};
}