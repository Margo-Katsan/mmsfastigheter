import "server-only";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";

import type { Prisma } from "@/generated/prisma/client";

import type {
  AdminProject,
  AdminProjectFilters,
} from "@/types/admin-project";

const projectSelect = {
  id: true,
  slug: true,
  title: true,
  location: true,
  locationSlug: true,

  type: true,
  publicationStatus: true,

  description: true,
  contactText: true,
  ctaLabel: true,

  area: true,
  apartments: true,
  apartmentsApproximate: true,

  featured: true,
  sortOrder: true,

  createdAt: true,
  updatedAt: true,

  images: {
    orderBy: [
      { isPrimary: "desc" },
      { sortOrder: "asc" },
      { id: "asc" },
    ],
    take: 1,

    select: {
      url: true,
    },
  },
} satisfies Prisma.PropertySelect;

type ProjectRecord = Prisma.PropertyGetPayload<{
  select: typeof projectSelect;
}>;

function mapProject(
  record: ProjectRecord
): AdminProject {
  const { images, ...project } = record;

  return {
    ...project,
    image: images[0]?.url ?? null,
  };
}

export async function getAdminProjects(
  filters: AdminProjectFilters
) {
  const user = await requireUser();

  const where: Prisma.PropertyWhereInput = {
    kind: "PROJECT",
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

  const [
    projects,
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

      select: projectSelect,
    }),

    prisma.property.count({
      where: {
        kind: "PROJECT",
      },
    }),

    prisma.property.count({
      where: {
        kind: "PROJECT",
        publicationStatus: "PUBLISHED",
      },
    }),

    prisma.property.count({
      where: {
        kind: "PROJECT",
        publicationStatus: "DRAFT",
      },
    }),

    prisma.property.count({
      where: {
        kind: "PROJECT",
        publicationStatus: "ARCHIVED",
      },
    }),
  ]);

  return {
    projects: projects.map(mapProject),

    canDelete: user.role === "ADMIN",

    statistics: {
      total,
      published,
      drafts,
      archived,
    },
  };
}

export async function getAdminProject(
  id: string
): Promise<AdminProject | null> {
  await requireUser();

  const project = await prisma.property.findFirst({
    where: {
      id,
      kind: "PROJECT",
    },

    select: projectSelect,
  });

  return project ? mapProject(project) : null;
}