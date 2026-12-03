import "server-only";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";

import type {
  DashboardStatistics,
  RecentProperty,
} from "@/types/admin";

export async function getDashboardData() {
  const user = await requireUser();

  const [
    properties,
    projects,
    teamMembers,
    published,
    drafts,
    archived,
    recentProperties,
  ] = await Promise.all([
    prisma.property.count({
      where: {
        kind: "PROPERTY",
      },
    }),

    prisma.property.count({
      where: {
        kind: "PROJECT",
      },
    }),

    prisma.teamMember.count({
      where: {
        isActive: true,
      },
    }),

    prisma.property.count({
      where: {
        publicationStatus: "PUBLISHED",
      },
    }),

    prisma.property.count({
      where: {
        publicationStatus: "DRAFT",
      },
    }),

    prisma.property.count({
      where: {
        publicationStatus: "ARCHIVED",
      },
    }),

    prisma.property.findMany({
      take: 5,

      orderBy: [
        { updatedAt: "desc" },
        { id: "desc" },
      ],

      select: {
        id: true,
        slug: true,
        title: true,
        location: true,
        kind: true,
        publicationStatus: true,
        updatedAt: true,
      },
    }),
  ]);

  const statistics: DashboardStatistics = {
    properties,
    projects,
    teamMembers,
    published,
    drafts,
    archived,
  };

  return {
    user,
    statistics,
    recentProperties:
      recentProperties as RecentProperty[],
  };
}