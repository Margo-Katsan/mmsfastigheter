import type { MetadataRoute } from "next";

import {
  cacheLife,
  cacheTag,
} from "next/cache";

import { siteConfig } from "@/config/site";

import {
  PUBLIC_CACHE_TAGS,
} from "@/lib/public/cache";

import {
  getPublicProperties,
} from "@/lib/public/properties";

import {
  getPublicProjects,
} from "@/lib/public/projects";

export default async function sitemap():
  Promise<MetadataRoute.Sitemap> {
  "use cache";

  cacheTag(
    PUBLIC_CACHE_TAGS.properties,
    PUBLIC_CACHE_TAGS.projects
  );

  cacheLife({
    stale: 60,
    revalidate: 300,
    expire: 3600,
  });

  const [properties, projects] =
    await Promise.all([
      getPublicProperties(),
      getPublicProjects(),
    ]);

  const staticPaths = [
    "/",
    "/fastigheter",
    "/projekt",
    "/om-oss",
    "/kontakt",
    "/felanmalan",
    "/integritetspolicy",
  ];

  const staticPages: MetadataRoute.Sitemap =
    staticPaths.map((path) => ({
      url: new URL(
        path,
        siteConfig.url
      ).toString(),
    }));

  const propertyPages: MetadataRoute.Sitemap =
    properties.map((property) => ({
      url: new URL(
        property.href,
        siteConfig.url
      ).toString(),

      lastModified:
        property.updatedAt,
    }));

  const projectPages: MetadataRoute.Sitemap =
    projects.map((project) => ({
      url: new URL(
        project.href,
        siteConfig.url
      ).toString(),

      lastModified:
        project.updatedAt,
    }));

  return [
    ...staticPages,
    ...propertyPages,
    ...projectPages,
  ];
}