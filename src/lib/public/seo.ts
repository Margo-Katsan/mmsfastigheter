import "server-only";

import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

import {
  createMetadata,
} from "@/lib/seo";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

type WebsiteMetadataOptions = {
  title: string;
  description: string;

  path?: string;

  image?: string | null;
  imageAlt?: string | null;

  absoluteTitle?: boolean;
  noIndex?: boolean;
};

export async function createWebsiteMetadata(
  options: WebsiteMetadataOptions
): Promise<Metadata> {
  const settings =
    await getPublicSiteSettings();

  return createMetadata({
    ...options,

    companyName:
      settings?.companyName ||
      siteConfig.name,
  });
}

export async function getHomepageMetadata():
  Promise<Metadata> {
  const settings =
    await getPublicSiteSettings();

  const companyName =
    settings?.companyName ||
    siteConfig.name;

  const region =
    settings?.region?.trim();

  const established =
    settings?.established;

  const title = [
    companyName,
    "– Fastigheter",
    region ? `i ${region}` : "",
    established ? `sedan ${established}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return createMetadata({
    title,

    description:
      settings?.description?.trim() ||
      siteConfig.description,

    companyName,

    path: "/",

    absoluteTitle: true,
  });
}