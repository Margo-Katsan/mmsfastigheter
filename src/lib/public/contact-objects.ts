import "server-only";

import {
  getWebsiteProperties,
  getWebsiteProjects,
} from "@/lib/public/website";

export type ContactObjectOption = {
  label: string;
  value: string;
};

export async function getContactObjects():
  Promise<ContactObjectOption[]> {
  const [properties, projects] = await Promise.all([
    getWebsiteProperties(),
    getWebsiteProjects(),
  ]);

  return [...properties, ...projects].map(
    (property) => ({
      label: `${property.title} – ${property.location}`,
      value: property.id,
    })
  );
}