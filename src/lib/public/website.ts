import "server-only";

import {
  getPublicProperties,
  getFeaturedProperties,
  getPublicPropertyBySlug,
} from "./properties";

import {
  getPublicProjects,
  getFeaturedProjects,
  getPublicProjectBySlug,
} from "./projects";

import {
  toWebsiteProperty,
  toWebsiteProperties,
} from "./adapters";

export async function getWebsiteProperties() {
  const properties =
    await getPublicProperties();

  return toWebsiteProperties(properties);
}

export async function getWebsiteProjects() {
  const projects =
    await getPublicProjects();

  return toWebsiteProperties(projects);
}

export async function getWebsiteFeaturedProperties(
  limit = 6
) {
  const properties =
    await getFeaturedProperties(limit);

  return toWebsiteProperties(properties);
}

export async function getWebsiteFeaturedProjects(
  limit = 3
) {
  const projects =
    await getFeaturedProjects(limit);

  return toWebsiteProperties(projects);
}

export async function getWebsiteProperty(
  slug: string
) {
  const property =
    await getPublicPropertyBySlug(slug);

  return property
    ? toWebsiteProperty(property)
    : null;
}

export async function getWebsiteProject(
  slug: string
) {
  const project =
    await getPublicProjectBySlug(slug);

  return project
    ? toWebsiteProperty(project)
    : null;
}

export async function getWebsiteCatalog() {
  const [properties, projects] =
    await Promise.all([
      getWebsiteProperties(),
      getWebsiteProjects(),
    ]);

  return [...properties, ...projects];
}