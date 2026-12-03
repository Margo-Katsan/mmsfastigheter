"use server";

import { put, del } from "@vercel/blob";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";

import {
  requireUser,
  requireAdmin,
} from "@/lib/auth/session";

import { optimizeImage } from "@/lib/media/image";
import { lockMedia } from "@/lib/media/lock";

import { createSlug } from "@/lib/validations/property";

import type {
  MediaActionState,
} from "@/types/admin-media";

function revalidateMediaPages() {
  revalidatePath("/admin/media");

  revalidatePath("/admin/fastigheter");
  revalidatePath("/admin/fastigheter/ny");
  revalidatePath("/admin/fastigheter/[id]", "page");

  revalidatePath("/admin/projekt");
  revalidatePath("/admin/projekt/ny");
  revalidatePath("/admin/projekt/[id]", "page");

  revalidatePath("/admin/medarbetare");
  revalidatePath("/admin/medarbetare/ny");
  revalidatePath("/admin/medarbetare/[id]", "page");
}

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

        deletionPending: false,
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

  revalidateMediaPages();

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
    const result =
      await prisma.mediaAsset.updateMany({
        where: {
          id,
          deletionPending: false,
        },

        data: {
          alt: alt || null,
        },
      });

    if (result.count === 0) {
      return {
        error: "Bilden är inte tillgänglig.",
      };
    }
  } catch {
    return {
      error:
        "Alternativtexten kunde inte sparas.",
    };
  }

  revalidateMediaPages();

  return {
    success: true,
    message: "Alternativtexten har sparats.",
  };
}

export async function deleteMedia(
  id: string,
  _state: MediaActionState,
  formData: FormData
): Promise<MediaActionState> {
  await requireAdmin();

  if (formData.get("confirmation") !== "DELETE") {
    return {
      error: "Bekräfta borttagningen.",
    };
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return {
      error: "Bildlagringen är inte konfigurerad.",
    };
  }

  let asset: {
    id: string;
    url: string;
    storageKey: string;
  };

  // Step 1:
  // Check usage and mark the asset for deletion.

  try {
    asset = await prisma.$transaction(
      async (tx) => {
        await lockMedia(tx);

        const existing =
          await tx.mediaAsset.findUnique({
            where: {
              id,
            },

            select: {
              id: true,
              url: true,
              storageKey: true,
            },
          });

        if (!existing) {
          throw new Error("MEDIA_NOT_FOUND");
        }

        const propertyUsage =
          await tx.propertyImage.count({
            where: {
              OR: [
                { url: existing.url },
                {
                  storageKey:
                    existing.storageKey,
                },
              ],
            },
          });

        const teamUsage =
          await tx.teamMember.count({
            where: {
              OR: [
                { imageUrl: existing.url },
                {
                  imageKey:
                    existing.storageKey,
                },
              ],
            },
          });

        const duplicateAssets =
          await tx.mediaAsset.count({
            where: {
              id: {
                not: existing.id,
              },

              url: existing.url,
            },
          });

        if (
          propertyUsage > 0 ||
          teamUsage > 0 ||
          duplicateAssets > 0
        ) {
          throw new Error("MEDIA_IN_USE");
        }

        await tx.mediaAsset.update({
          where: {
            id,
          },

          data: {
            deletionPending: true,
          },
        });

        return existing;
      },
      {
        isolationLevel: "ReadCommitted",
        maxWait: 5000,
        timeout: 10000,
      }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "MEDIA_IN_USE") {
        return {
          error:
            "Bilden används och kan inte tas bort.",
        };
      }

      if (error.message === "MEDIA_NOT_FOUND") {
        return {
          error: "Bilden finns inte.",
        };
      }
    }

    console.error(
      "Media deletion preparation failed.",
      error
    );

    return {
      error:
        "Borttagningen kunde inte förberedas.",
    };
  }

  // Step 2:
  // Delete the physical file outside the transaction.

  try {
    await del(asset.url);
  } catch (error) {
    console.error(
      "Blob deletion failed:",
      error
    );

    revalidateMediaPages();

    return {
      error:
        "Bilden kunde inte tas bort från lagringen. Försök igen.",
    };
  }

  // Step 3:
  // Remove the database record.

  try {
    await prisma.mediaAsset.deleteMany({
      where: {
        id: asset.id,
        storageKey: asset.storageKey,
        deletionPending: true,
      },
    });
  } catch (error) {
    console.error(
      "Media database cleanup failed.",
      error
    );

    revalidateMediaPages();

    return {
      error:
        "Bildfilen har tagits bort, men posten kunde inte rensas. Försök igen.",
    };
  }

  revalidateMediaPages();

  return {
    success: true,
    message: "Bilden har tagits bort.",
  };
}