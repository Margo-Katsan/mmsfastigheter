import "server-only";

import type {
  Prisma,
} from "@/generated/prisma/client";

import type {
  LegacyImageOption,
} from "@/types/admin-media";

type MediaReader = Pick<
  Prisma.TransactionClient,
  "mediaAsset"
>;

export async function resolveImage(
  db: MediaReader,
  url: string,
  legacyOptions: readonly LegacyImageOption[],
  currentUrl?: string | null
) {
  if (!url) {
    return null;
  }

  const asset = await db.mediaAsset.findFirst({
    where: {
      url,
    },

    select: {
      url: true,
      storageKey: true,
      alt: true,
    },
  });

  if (asset) {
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