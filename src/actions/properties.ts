"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

import {
  resolveImage,
} from "@/lib/media/resolve-image";

import {
  propertyImageOptions,
} from "@/data/admin-property-options";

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
    const selectedImage = await resolveImage(
  prisma,
  image,
  propertyImageOptions
);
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