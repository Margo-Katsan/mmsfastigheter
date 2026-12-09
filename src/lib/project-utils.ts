import "server-only";

import {
  getWebsiteProject,
  getWebsiteProjects,
} from "@/lib/public/website";

export async function getProjectBySlug(
  slug: string
) {
  return getWebsiteProject(slug);
}

export async function getRelatedProjects(
  projectId: string,
  limit = 2
) {
  const projects = await getWebsiteProjects();

  return projects
    .filter((project) => project.id !== projectId)
    .slice(0, limit);
}