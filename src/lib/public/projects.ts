import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { prisma } from "@/lib/prisma";

import type {
  PublicProject,
} from "@/types/public";

import {
  PUBLIC_CACHE_TAGS,
} from "./cache";

import {
  publicPropertySelect,
  mapPublicProperty,
} from "./properties";

export async function getPublicProjects():
  Promise<PublicProject[]> {
  "use cache";

  cacheTag(PUBLIC_CACHE_TAGS.projects);

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 3600,
  });

  const projects =
    await prisma.property.findMany({
      where: {
        kind: "PROJECT",
        publicationStatus: "PUBLISHED",
      },

      orderBy: [
        { sortOrder: "asc" },
        { title: "asc" },
        { id: "asc" },
      ],

      select: publicPropertySelect,
    });

  return projects.map((project) =>
    mapPublicProperty(project, "/projekt")
  );
}

export async function getFeaturedProjects(
  limit = 3
): Promise<PublicProject[]> {
  "use cache";

  cacheTag(PUBLIC_CACHE_TAGS.projects);

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 3600,
  });

  const take = Number.isFinite(limit)
    ? Math.max(1, Math.min(20, Math.trunc(limit)))
    : 3;

  const projects =
    await prisma.property.findMany({
      where: {
        kind: "PROJECT",
        publicationStatus: "PUBLISHED",
        featured: true,
      },

      orderBy: [
        { sortOrder: "asc" },
        { title: "asc" },
        { id: "asc" },
      ],

      take,

      select: publicPropertySelect,
    });

  return projects.map((project) =>
    mapPublicProperty(project, "/projekt")
  );
}

export async function getPublicProjectBySlug(
  slug: string
): Promise<PublicProject | null> {
  "use cache";

  cacheTag(PUBLIC_CACHE_TAGS.projects);

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 3600,
  });

  const project =
    await prisma.property.findFirst({
      where: {
        slug,
        kind: "PROJECT",
        publicationStatus: "PUBLISHED",
      },

      select: publicPropertySelect,
    });

  return project
    ? mapPublicProperty(project, "/projekt")
    : null;
}