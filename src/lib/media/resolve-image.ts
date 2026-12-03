import "server-only";

import type {
  Prisma,
} from "@/generated/prisma/client";

import type {
  LegacyImageOption,
} from "@/types/admin-media";

import { lockMedia } from "./lock";

export async function resolveImage(
  tx: Prisma.TransactionClient,
  url: string,
  legacyOptions: readonly LegacyImageOption[],
  currentUrl?: string | null
) {
  if (!url) {
    return null;
  }

  await lockMedia(tx);

  const asset = await tx.mediaAsset.findFirst({
    where: {
      url,
    },

    select: {
      url: true,
      storageKey: true,
      alt: true,
      deletionPending: true,
    },
  });

  if (asset) {
    if (asset.deletionPending) {
      throw new Error("INVALID_MEDIA_IMAGE");
    }

    return {
      url: asset.url,
      storageKey: asset.storageKey,
      alt: asset.alt,
    };
  }

  const isLegacyImage =
    url.startsWith("/images/") &&
    (
      legacyOptions.some(
        (option) => option.value === url
      ) ||
      url === currentUrl
    );

  if (isLegacyImage) {
    return {
      url,
      storageKey: null,
      alt: null,
    };
  }

  throw new Error("INVALID_MEDIA_IMAGE");
}