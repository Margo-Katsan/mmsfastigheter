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
    where: {
      deletionPending: false,
    },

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

export async function getMediaUsage(id: string) {
  await requireUser();

  const asset = await prisma.mediaAsset.findUnique({
    where: {
      id,
    },

    select: {
      url: true,
      storageKey: true,
      deletionPending: true,
    },
  });

  if (!asset) {
    return null;
  }

  const [
    properties,
    projects,
    teamMembers,
  ] = await Promise.all([
    prisma.propertyImage.count({
      where: {
        OR: [
          { url: asset.url },
          { storageKey: asset.storageKey },
        ],

        property: {
          kind: "PROPERTY",
        },
      },
    }),

    prisma.propertyImage.count({
      where: {
        OR: [
          { url: asset.url },
          { storageKey: asset.storageKey },
        ],

        property: {
          kind: "PROJECT",
        },
      },
    }),

    prisma.teamMember.count({
      where: {
        OR: [
          { imageUrl: asset.url },
          { imageKey: asset.storageKey },
        ],
      },
    }),
  ]);

  return {
    properties,
    projects,
    teamMembers,

    deletionPending:
      asset.deletionPending,

    total:
      properties +
      projects +
      teamMembers,
  };
}