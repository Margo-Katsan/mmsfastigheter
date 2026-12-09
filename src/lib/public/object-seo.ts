import "server-only";

import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

import {
  createWebsiteMetadata,
} from "@/lib/public/seo";

import {
  normalizeSeoText,
} from "@/lib/seo";

import type { Property } from "@/types/property";

type ObjectKind = "property" | "project";

function getObjectTitle(
  property: Property,
  kind: ObjectKind
): string {
  return kind === "project"
    ? `${property.title} – Projekt i ${property.location}`
    : `${property.title} – ${property.location}`;
}

export async function getObjectMetadata(
  property: Property,
  kind: ObjectKind
): Promise<Metadata> {
  const title = getObjectTitle(
    property,
    kind
  );

  return createWebsiteMetadata({
    title,

    description: property.description,

    path: property.href,

    image: property.image,

    imageAlt:
      property.imageAlt?.trim() ||
      `${property.title} i ${property.location}`,
  });
}

export function getObjectBreadcrumbJsonLd(
  property: Property,
  kind: ObjectKind
) {
  const isProject = kind === "project";

  const items = [
    {
      name: "Hem",
      path: "/",
    },
    {
      name: isProject
        ? "Projekt"
        : "Fastigheter",

      path: isProject
        ? "/projekt"
        : "/fastigheter",
    },
    {
      name: `${property.title} – ${property.location}`,
      path: property.href,
    },
  ];

  return {
    "@context": "https://schema.org",

    "@type": "BreadcrumbList",

    "@id": `${
      new URL(
        property.href,
        siteConfig.url
      ).toString()
    }#breadcrumb`,

    itemListElement: items.map(
      (item, index) => ({
        "@type": "ListItem",

        position: index + 1,

        name: item.name,

        item: new URL(
          item.path,
          siteConfig.url
        ).toString(),
      })
    ),
  };
}

export function getObjectPageJsonLd(
  property: Property,
  kind: ObjectKind
) {
  const url = new URL(
    property.href,
    siteConfig.url
  ).toString();

  const image = property.image?.trim()
    ? new URL(
        property.image,
        siteConfig.url
      ).toString()
    : null;

  return {
    "@context": "https://schema.org",

    "@type":
      kind === "property"
        ? "RealEstateListing"
        : "WebPage",

    "@id": `${url}#webpage`,

    url,

    name: getObjectTitle(
      property,
      kind
    ),

    description: normalizeSeoText(
      property.description
    ),

    inLanguage: siteConfig.language,

    isPartOf: {
      "@id": `${siteConfig.url}/#website`,
    },

    publisher: {
      "@id": `${siteConfig.url}/#organization`,
    },

    breadcrumb: {
      "@id": `${url}#breadcrumb`,
    },

    ...(image
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",

            url: image,

            caption:
              property.imageAlt?.trim() ||
              property.title,
          },
        }
      : {}),

    mainEntity: {
      "@type": "Place",

      name: property.title,

      description: normalizeSeoText(
        property.description
      ),

      address: {
        "@type": "PostalAddress",

        addressLocality:
          property.location,

        addressCountry: "SE",
      },

      ...(image
        ? {
            image,
          }
        : {}),
    },
  };
}