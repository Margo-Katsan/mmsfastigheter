import { Suspense } from "react";

import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { Container } from "@/components/ui/Container";

import { PropertyDetails } from "@/components/properties/PropertyDetails";
import { RelatedProperties } from "@/components/properties/RelatedProperties";

import {
  ObjectStructuredData,
} from "@/components/seo/ObjectStructuredData";

import {
  getWebsiteProperty,
} from "@/lib/public/website";

import {
  getObjectMetadata,
} from "@/lib/public/object-seo";

type PropertyPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: PropertyPageProps): Promise<Metadata> {
  const { slug } = await params;

  const property =
    await getWebsiteProperty(slug);

  if (!property) {
    notFound();
  }

  return getObjectMetadata(
    property,
    "property"
  );
}

async function PropertyPageContent({
  params,
}: PropertyPageProps) {
  const { slug } = await params;

  const property =
    await getWebsiteProperty(slug);

  if (!property) {
    notFound();
  }

  return (
    <>
      <ObjectStructuredData
        property={property}
        kind="property"
      />

      <PropertyDetails
        property={property}
      />

      <RelatedProperties
        property={property}
      />
    </>
  );
}

function PropertyDetailsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="motion-safe:animate-pulse bg-background py-10 sm:py-14 lg:py-20"
    >
      <Container>
        <div className="mb-8 h-4 w-48 rounded bg-border" />

        <div className="space-y-4">
          <div className="h-4 w-32 rounded bg-border" />

          <div className="h-12 w-full max-w-2xl rounded bg-border" />

          <div className="h-5 w-48 rounded bg-border" />
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">

          <div className="min-w-0 space-y-8">
            <div className="aspect-[16/10] rounded-card bg-border" />

            <div className="space-y-4">
              <div className="h-8 w-48 rounded bg-border" />

              <div className="h-4 w-full rounded bg-border" />

              <div className="h-4 w-full rounded bg-border" />

              <div className="h-4 w-4/5 rounded bg-border" />

              <div className="h-4 w-3/5 rounded bg-border" />
            </div>
          </div>

          <div className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-card">
            <div className="h-7 w-40 rounded bg-border" />

            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4 border-b border-border pb-4"
                >
                  <div className="h-4 w-24 rounded bg-border" />

                  <div className="h-4 w-20 rounded bg-border" />
                </div>
              )
            )}

            <div className="h-12 w-full rounded-button bg-border" />
          </div>

        </div>
      </Container>
    </section>
  );
}

export default function PropertyPage({
  params,
}: PropertyPageProps) {
  return (
    <main className="flex-1">
      <Suspense fallback={<PropertyDetailsSkeleton />}>
        <PropertyPageContent
          params={params}
        />
      </Suspense>
    </main>
  );
}