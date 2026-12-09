import type {
  Property,
} from "@/types/property";

import type {
  PublicProperty,
} from "@/types/public";

const propertyTypeMap = {
  RESIDENTIAL: "residential",
  COMMERCIAL: "commercial",
  INDUSTRIAL: "industrial",
  DEVELOPMENT: "development",
} as const;

const propertyStatusMap = {
  FOR_SALE: "Till salu",
  FOR_RENT: "Till uthyrning",
  FOR_SALE_OR_RENT: "Till salu / uthyrning",
  PROJECT: "Projekt",
} as const;

export function toWebsiteProperty(
  property: PublicProperty
): Property {
  return {
    id: property.slug,

    title: property.title,

    location: property.location,

    locationSlug: property.locationSlug,

    type: propertyTypeMap[property.type],

    status: propertyStatusMap[property.status],

    description: property.description,

    area: property.area ?? undefined,

    apartments:
      property.apartments ?? undefined,

    apartmentsApproximate:
      property.apartmentsApproximate,

    image: property.image ?? undefined,

    imageAlt: property.imageAlt ?? undefined,

    contactText:
      property.contactText ?? undefined,

    ctaLabel:
      property.ctaLabel ?? undefined,

    href: property.href,
  };
}

export function toWebsiteProperties(
  properties: PublicProperty[]
): Property[] {
  return properties.map(toWebsiteProperty);
}