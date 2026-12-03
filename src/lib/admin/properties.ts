import "server-only";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";

import type {
  AdminPropertyFilters,
} from "@/types/admin-property";

import type {
  Prisma,
} from "@/generated/prisma/client";

export async function getAdminProperties(
  filters: AdminPropertyFilters
) {
  await requireUser();

  const where: Prisma.PropertyWhereInput = {
    kind: "PROPERTY",
  };

  if (filters.search) {
    where.OR = [
      {
        title: {
          contains: filters.search,
          mode: "insensitive",
        },
      },
      {
        location: {
          contains: filters.search,
          mode: "insensitive",
        },
      },
    ];
  }

  if (
    filters.publication === "PUBLISHED" ||
    filters.publication === "DRAFT" ||
    filters.publication === "ARCHIVED"
  ) {
    where.publicationStatus = filters.publication;
  }

  if (
    filters.status === "FOR_SALE" ||
    filters.status === "FOR_RENT" ||
    filters.status === "FOR_SALE_OR_RENT"
  ) {
    where.status = filters.status;
  }

  const [
    properties,
    total,
    published,
    drafts,
    archived,
  ] = await Promise.all([
    prisma.property.findMany({
      where,

      orderBy: [
        { sortOrder: "asc" },
        { updatedAt: "desc" },
        { id: "asc" },
      ],

      include: {
        images: {
          orderBy: [
            { isPrimary: "desc" },
            { sortOrder: "asc" },
          ],
          take: 1,
        },
      },
    }),

    prisma.property.count({
      where: {
        kind: "PROPERTY",
      },
    }),

    prisma.property.count({
      where: {
        kind: "PROPERTY",
        publicationStatus: "PUBLISHED",
      },
    }),

    prisma.property.count({
      where: {
        kind: "PROPERTY",
        publicationStatus: "DRAFT",
      },
    }),

    prisma.property.count({
      where: {
        kind: "PROPERTY",
        publicationStatus: "ARCHIVED",
      },
    }),
  ]);

  return {
    properties: properties.map((property) => ({
      ...property,
      image: property.images[0]?.url ?? null,
    })),

    statistics: {
      total,
      published,
      drafts,
      archived,
    },
  };
}

export async function getAdminProperty(id: string) {
  await requireUser();

  const property = await prisma.property.findFirst({
    where: {
      id,
      kind: "PROPERTY",
    },

    include: {
      images: {
        orderBy: [
          { isPrimary: "desc" },
          { sortOrder: "asc" },
        ],
        take: 1,
      },
    },
  });

  if (!property) {
    return null;
  }

  return {
    ...property,
    image: property.images[0]?.url ?? null,
  };
}