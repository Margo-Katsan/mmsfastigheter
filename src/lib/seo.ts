import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

type CreateMetadataOptions = {
  title: string;
  description: string;

  path?: string;

  image?: string | null;
  imageAlt?: string | null;

  companyName?: string;

  absoluteTitle?: boolean;
  noIndex?: boolean;
};

export function normalizeSeoText(
  value: string
): string {
  return value
    .replace(/\s+/g, " ")
    .trim();
}

export function truncateSeoText(
  value: string,
  maxLength = 160
): string {
  const text = normalizeSeoText(value);

  if (text.length <= maxLength) {
    return text;
  }

  const shortened = text.slice(
    0,
    maxLength - 1
  );

  const lastSpace =
    shortened.lastIndexOf(" ");

  return `${
    lastSpace > maxLength * 0.7
      ? shortened.slice(0, lastSpace)
      : shortened
  }…`;
}

export function createMetadata({
  title,
  description,

  path = "/",

  image,
  imageAlt,

  companyName = siteConfig.name,

  absoluteTitle = false,
  noIndex = false,
}: CreateMetadataOptions): Metadata {
  const normalizedTitle =
    normalizeSeoText(title);

  const normalizedCompanyName =
    normalizeSeoText(companyName) ||
    siteConfig.name;

  const normalizedDescription =
    truncateSeoText(description) ||
    siteConfig.description;

  const fullTitle = absoluteTitle
    ? normalizedTitle
    : `${normalizedTitle} | ${normalizedCompanyName}`;

  const url = new URL(
    path,
    siteConfig.url
  ).toString();

  const imageUrl = new URL(
    image?.trim() || siteConfig.ogImage,
    siteConfig.url
  ).toString();

  const resolvedImageAlt =
    imageAlt?.trim() || fullTitle;

  const indexable =
    siteConfig.indexable && !noIndex;

  return {
    title: {
      absolute: fullTitle,
    },

    description:
      normalizedDescription,

    alternates: {
      canonical: url,
    },

    robots: {
      index: indexable,
      follow: indexable,
    },

    openGraph: {
      type: "website",

      locale: siteConfig.locale,

      url,

      siteName:
        normalizedCompanyName,

      title: fullTitle,

      description:
        normalizedDescription,

      images: [
        {
          url: imageUrl,
          alt: resolvedImageAlt,

          ...(!image?.trim()
            ? {
                width: 1200,
                height: 630,
              }
            : {}),
        },
      ],
    },

    twitter: {
      card: "summary_large_image",

      title: fullTitle,

      description:
        normalizedDescription,

      images: [
        {
          url: imageUrl,
          alt: resolvedImageAlt,
        },
      ],
    },
  };
}