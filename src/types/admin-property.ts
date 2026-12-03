import type {
  PropertyType,
  PropertyStatus,
  PublicationStatus,
} from "@/generated/prisma/enums";

export type AdminProperty = {
  id: string;
  slug: string;
  title: string;
  location: string;
  locationSlug: string;

  type: PropertyType;
  status: PropertyStatus;
  publicationStatus: PublicationStatus;

  description: string;
  contactText: string | null;
  ctaLabel: string | null;

  area: number | null;
  apartments: number | null;

  featured: boolean;
  sortOrder: number;

  image: string | null;

  createdAt: Date;
  updatedAt: Date;
};

export type AdminPropertyFilters = {
  search: string;
  publication: string;
  status: string;
};

export type PropertyFormValues = {
  title: string;
  slug: string;
  location: string;
  type: string;
  status: string;
  publicationStatus: string;
  description: string;
  contactText: string;
  ctaLabel: string;
  area: string;
  apartments: string;
  featured: boolean;
  sortOrder: string;
  image: string;
};

export type PropertyActionState = {
  error?: string;
  errors?: Record<string, string[] | undefined>;
};