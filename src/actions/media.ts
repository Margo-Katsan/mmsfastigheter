"use server";

import { put, del } from "@vercel/blob";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
} from "@/lib/auth/session";

import { optimizeImage } from "@/lib/media/image";

import { createSlug } from "@/lib/validations/property";

import type {
  MediaActionState,
} from "@/types/admin-media";

export async function uploadMedia(
  _state: MediaActionState,
  formData: FormData
): Promise<MediaActionState> {
  await requireUser();

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return {
      error: "Välj en bild att ladda upp.",
    };
  }

  const alt = String(
    formData.get("alt") ?? ""
  ).trim();

  if (alt.length > 300) {
    return {
      error: "Alternativtexten är för lång.",
    };
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return {
      error: "Bildlagringen är inte konfigurerad.",
    };
  }

  let image: Awaited<
    ReturnType<typeof optimizeImage>
  >;

  try {
    image = await optimizeImage(file);
  } catch {
    return {
      error:
        "Bilden kunde inte behandlas. Kontrollera format, filstorlek och upplösning.",
    };
  }

  const originalName = file.name.replace(
    /\.[^.]+$/,
    ""
  );

  const safeName =
    createSlug(originalName).slice(0, 100) ||
    "bild";

  const filename = `${safeName}.webp`;

  let uploadedUrl: string | null = null;

  try {
    const blob = await put(
      `media/${filename}`,
      image.buffer,
      {
        access: "public",
        addRandomSuffix: true,
        contentType: image.mimeType,
      }
    );

    uploadedUrl = blob.url;

    await prisma.mediaAsset.create({
      data: {
        filename,

        url: blob.url,
        storageKey: blob.pathname,

        mimeType: image.mimeType,
        size: image.size,

        width: image.width,
        height: image.height,

        alt: alt || null,
      },
    });
  } catch (error) {
    if (uploadedUrl) {
      try {
        await del(uploadedUrl);
      } catch {
        console.error(
          "Orphaned media blob:",
          uploadedUrl
        );
      }
    }

    console.error(
      "Media upload failed:",
      error
    );

    return {
      error: "Bilden kunde inte sparas.",
    };
  }

  revalidatePath("/admin/media");

  return {
    success: true,
    message: "Bilden har laddats upp.",
  };
}

export async function updateMediaAlt(
  id: string,
  _state: MediaActionState,
  formData: FormData
): Promise<MediaActionState> {
  await requireUser();

  const alt = String(
    formData.get("alt") ?? ""
  ).trim();

  if (alt.length > 300) {
    return {
      error:
        "Alternativtexten får vara högst 300 tecken.",
    };
  }

  try {
    await prisma.mediaAsset.update({
      where: {
        id,
      },

      data: {
        alt: alt || null,
      },
    });
  } catch {
    return {
      error:
        "Alternativtexten kunde inte sparas.",
    };
  }

  revalidatePath("/admin/media");

  return {
    success: true,
    message: "Alternativtexten har sparats.",
  };
}