import "server-only";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { prisma } from "@/lib/prisma";

import type {
  Prisma,
} from "@/generated/prisma/client";

import type {
  PublicProperty,
} from "@/types/public";

import {
  PUBLIC_CACHE_TAGS,
} from "./cache";

export const publicPropertySelect = {
  id: true,
  slug: true,

  title: true,

  location: true,
  locationSlug: true,

  type: true,
  status: true,

  description: true,

  contactText: true,
  ctaLabel: true,

  area: true,
  apartments: true,
  apartmentsApproximate: true,

  featured: true,

  updatedAt: true,

  images: {
    orderBy: [
      { isPrimary: "desc" },
      { sortOrder: "asc" },
      { id: "asc" },
    ],

    select: {
      url: true,
      alt: true,
    },
  },
} satisfies Prisma.PropertySelect;

type PropertyRecord =
  Prisma.PropertyGetPayload<{
    select: typeof publicPropertySelect;
  }>;

export function mapPublicProperty(
  property: PropertyRecord,
  basePath = "/fastigheter"
): PublicProperty {
  const primaryImage = property.images[0];

  return {
    ...property,

    image: primaryImage?.url ?? null,

    imageAlt: primaryImage?.alt ?? null,

    href: `${basePath}/${property.slug}`,
  };
}

export async function getPublicProperties():
  Promise<PublicProperty[]> {
  "use cache";

  cacheTag(PUBLIC_CACHE_TAGS.properties);

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 3600,
  });

  const properties =
    await prisma.property.findMany({
      where: {
        kind: "PROPERTY",
        publicationStatus: "PUBLISHED",
      },

      orderBy: [
        { sortOrder: "asc" },
        { title: "asc" },
        { id: "asc" },
      ],

      select: publicPropertySelect,
    });

  return properties.map((property) =>
    mapPublicProperty(property)
  );
}

export async function getFeaturedProperties(
  limit = 6
): Promise<PublicProperty[]> {
  "use cache";

  cacheTag(PUBLIC_CACHE_TAGS.properties);

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 3600,
  });

  const take = Number.isFinite(limit)
    ? Math.max(1, Math.min(20, Math.trunc(limit)))
    : 6;

  const properties =
    await prisma.property.findMany({
      where: {
        kind: "PROPERTY",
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

  return properties.map((property) =>
    mapPublicProperty(property)
  );
}

export async function getPublicPropertyBySlug(
  slug: string
): Promise<PublicProperty | null> {
  "use cache";

  cacheTag(PUBLIC_CACHE_TAGS.properties);

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 3600,
  });

  const property =
    await prisma.property.findFirst({
      where: {
        slug,
        kind: "PROPERTY",
        publicationStatus: "PUBLISHED",
      },

      select: publicPropertySelect,
    });

  return property
    ? mapPublicProperty(property)
    : null;
}