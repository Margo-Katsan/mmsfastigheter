import type {
  PropertyType,
  PropertyStatus,
} from "@/generated/prisma/enums";

export type PublicImage = {
  url: string;
  alt: string | null;
};

export type PublicProperty = {
  id: string;
  slug: string;

  title: string;

  location: string;
  locationSlug: string;

  type: PropertyType;
  status: PropertyStatus;

  description: string;

  contactText: string | null;
  ctaLabel: string | null;

  area: number | null;
  apartments: number | null;

  apartmentsApproximate: boolean;

  featured: boolean;

  image: string | null;
  imageAlt: string | null;

  images: PublicImage[];

  href: string;

  updatedAt: Date;
};

export type PublicProject = PublicProperty;

export type PublicTeamMember = {
  id: string;
  slug: string;

  name: string;
  role: string;

  description: string | null;

  phone: string | null;
  phoneHref: string | null;
  email: string | null;

  imageUrl: string | null;
};

export type PublicSiteSettings = {
  companyName: string;

  description: string;
  development: string | null;

  established: number;
  region: string;
  propertyArea: number;

  organisationNumber: string | null;

  address: string | null;
  postalCode: string | null;
  city: string | null;

  phone: string | null;
  phoneHref: string | null;
  email: string | null;

  maintenanceEmail: string;
  emergencyPhone: string | null;
  emergencyPhoneHref: string | null;

  facebookUrl: string | null;
  instagramUrl: string | null;
  linkedinUrl: string | null;

  projectContactId: string | null;

  updatedAt: Date;
};