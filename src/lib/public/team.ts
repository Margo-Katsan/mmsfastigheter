import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { prisma } from "@/lib/prisma";

import type {
  PublicTeamMember,
} from "@/types/public";

import {
  PUBLIC_CACHE_TAGS,
} from "./cache";

export async function getPublicTeam():
  Promise<PublicTeamMember[]> {
  "use cache";

  cacheTag(PUBLIC_CACHE_TAGS.team);

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 3600,
  });

  return prisma.teamMember.findMany({
    where: {
      isActive: true,
    },

    orderBy: [
      { sortOrder: "asc" },
      { name: "asc" },
      { id: "asc" },
    ],

    select: {
      id: true,
      slug: true,

      name: true,
      role: true,

      description: true,

      phone: true,
      phoneHref: true,
      email: true,

      imageUrl: true,
    },
  });
}