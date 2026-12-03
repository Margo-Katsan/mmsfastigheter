import "server-only";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";

import type { Prisma } from "@/generated/prisma/client";

import type {
  AdminTeamMember,
  AdminTeamFilters,
} from "@/types/admin-team";

const teamMemberSelect = {
  id: true,
  slug: true,

  name: true,
  role: true,
  description: true,

  phone: true,
  phoneHref: true,
  email: true,

  imageUrl: true,

  sortOrder: true,
  isActive: true,

  createdAt: true,
  updatedAt: true,
} satisfies Prisma.TeamMemberSelect;

export async function getAdminTeam(
  filters: AdminTeamFilters
) {
  const user = await requireUser();

  const where: Prisma.TeamMemberWhereInput = {};

  if (filters.search) {
    where.OR = [
      {
        name: {
          contains: filters.search,
          mode: "insensitive",
        },
      },
      {
        role: {
          contains: filters.search,
          mode: "insensitive",
        },
      },
    ];
  }

  if (filters.status === "active") {
    where.isActive = true;
  }

  if (filters.status === "inactive") {
    where.isActive = false;
  }

  const [members, total, active, inactive] =
    await Promise.all([
      prisma.teamMember.findMany({
        where,

        orderBy: [
          { sortOrder: "asc" },
          { name: "asc" },
          { id: "asc" },
        ],

        select: teamMemberSelect,
      }),

      prisma.teamMember.count(),

      prisma.teamMember.count({
        where: {
          isActive: true,
        },
      }),

      prisma.teamMember.count({
        where: {
          isActive: false,
        },
      }),
    ]);

  return {
    members,

    canDelete: user.role === "ADMIN",

    statistics: {
      total,
      active,
      inactive,
    },
  };
}

export async function getAdminTeamMember(
  id: string
): Promise<AdminTeamMember | null> {
  await requireUser();

  return prisma.teamMember.findUnique({
    where: {
      id,
    },

    select: teamMemberSelect,
  });
}