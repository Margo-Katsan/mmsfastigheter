"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
  requireAdmin,
} from "@/lib/auth/session";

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
  revalidatePath("/admin");
  revalidatePath("/admin/fastigheter");
  revalidatePath("/fastigheter");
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
    await prisma.property.create({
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

    console.error("Property creation failed.");

    return {
      error: "Fastigheten kunde inte skapas.",
    };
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

  let previousSlug = "";

  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.property.findFirst({
        where: {
          id,
          kind: "PROPERTY",
        },
      });

      if (!existing) {
        throw new Error("Property not found.");
      }

      previousSlug = existing.slug;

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

      const primaryImage =
        await tx.propertyImage.findFirst({
          where: {
            propertyId: id,
            isPrimary: true,
          },
        });

      if (image) {
        if (primaryImage) {
          await tx.propertyImage.update({
            where: {
              id: primaryImage.id,
            },

            data: {
              url: image,
              alt: `${data.title} – ${data.location}`,
              storageKey:
                primaryImage.url === image
                  ? primaryImage.storageKey
                  : null,
            },
          });
        } else {
          await tx.propertyImage.create({
            data: {
              propertyId: id,
              url: image,
              alt: `${data.title} – ${data.location}`,
              isPrimary: true,
              sortOrder: 0,
            },
          });
        }
      } else {
        await tx.propertyImage.deleteMany({
          where: {
            propertyId: id,
            isPrimary: true,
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

    console.error("Property update failed.");

    return {
      error: "Fastigheten kunde inte uppdateras.",
    };
  }

  revalidatePropertyPages();

  revalidatePath(`/fastigheter/${previousSlug}`);
  revalidatePath(`/fastigheter/${data.slug}`);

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
  } catch {
    return {
      error: "Fastigheten kunde inte tas bort.",
    };
  }

  revalidatePropertyPages();
  revalidatePath("/fastigheter/[slug]", "page");

  return {};
}