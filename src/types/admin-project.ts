import type {
  PublicationStatus,
  PropertyType,
} from "@/generated/prisma/enums";

export type AdminProject = {
  id: string;
  slug: string;
  title: string;
  location: string;
  locationSlug: string;

  type: PropertyType;
  publicationStatus: PublicationStatus;

  description: string;
  contactText: string | null;
  ctaLabel: string | null;

  area: number | null;
  apartments: number | null;
  apartmentsApproximate: boolean;

  featured: boolean;
  sortOrder: number;

  image: string | null;

  createdAt: Date;
  updatedAt: Date;
};

export type AdminProjectFilters = {
  search: string;
  publication: string;
};

export type ProjectActionState = {
  error?: string;
  errors?: Record<string, string[] | undefined>;
};