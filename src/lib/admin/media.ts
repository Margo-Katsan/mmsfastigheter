import "server-only";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";

export async function getAdminMedia(
  search = ""
) {
  const user = await requireUser();

  const [assets, total, storage] =
    await Promise.all([
      prisma.mediaAsset.findMany({
        where: search
          ? {
              OR: [
                {
                  filename: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
                {
                  alt: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : {},

        orderBy: [
          { createdAt: "desc" },
          { id: "desc" },
        ],
      }),

      prisma.mediaAsset.count(),

      prisma.mediaAsset.aggregate({
        _sum: {
          size: true,
        },
      }),
    ]);

  return {
    assets,

    canDelete: user.role === "ADMIN",

    statistics: {
      total,
      storageSize: storage._sum.size ?? 0,
    },
  };
}

export async function getMediaOptions() {
  await requireUser();

  return prisma.mediaAsset.findMany({
    orderBy: {
      createdAt: "desc",
    },

    select: {
      id: true,
      filename: true,
      url: true,
      alt: true,
      width: true,
      height: true,
    },
  });
}