import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import {
  getAdminProperty,
} from "@/lib/admin/properties";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  PropertyForm,
} from "@/components/admin/properties/PropertyForm";
import { getMediaOptions } from "@/lib/admin/media";

export const metadata: Metadata = {
  title: "Redigera fastighet",
};

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function EditPropertyContent({
  params,
}: Props) {
  const { id } = await params;

  const [property, mediaAssets] =
  await Promise.all([
    getAdminProperty(id),
    getMediaOptions(),
  ]);

  if (!property) {
    notFound();
  }

  return (
    <>
      <Link
        href="/admin/fastigheter"
        className="mb-6 inline-flex items-center gap-2 text-sm text-primary hover:underline"
      >
        <ArrowLeft size={17} />
        Tillbaka till fastigheter
      </Link>

      <AdminPageHeading
        eyebrow="Administration / Fastigheter"
        title={`Redigera ${property.title}`}
        description={`Uppdatera informationen om fastigheten i ${property.location}.`}
      />

      <PropertyForm
        key={property.id}
        mediaAssets={mediaAssets}
        property={{
          id: property.id,
          slug: property.slug,
          title: property.title,
          location: property.location,
          locationSlug: property.locationSlug,
          type: property.type,
          status: property.status,
          publicationStatus: property.publicationStatus,
          description: property.description,
          contactText: property.contactText,
          ctaLabel: property.ctaLabel,
          area: property.area,
          apartments: property.apartments,
          featured: property.featured,
          sortOrder: property.sortOrder,
          image: property.image,
          createdAt: property.createdAt,
          updatedAt: property.updatedAt,
        }}
      />
    </>
  );
}

export default function EditPropertyPage({
  params,
}: Props) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted">
          Laddar fastighet...
        </p>
      }
    >
      <EditPropertyContent params={params} />
    </Suspense>
  );
}