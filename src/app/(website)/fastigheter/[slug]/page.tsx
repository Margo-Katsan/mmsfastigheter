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
      className="bg-background pt-6 pb-10 motion-safe:animate-pulse sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-16"
    >
      <Container>

        {/* Breadcrumbs */}
        <div className="flex items-center gap-3">
          <div className="size-4 shrink-0 rounded bg-border" />

          <div className="h-4 w-16 rounded bg-border" />

          <div className="h-4 w-24 rounded bg-border" />

          <div className="h-4 w-48 max-w-full rounded bg-border" />
        </div>

        {/* Main property section */}
        <div className="mt-6 grid items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 xl:gap-16">

          {/* Property image */}
          <div className="min-w-0">
            <div className="aspect-[4/3] rounded-card border border-border bg-border" />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div className="h-4 w-56 max-w-full rounded bg-border" />

              <div className="h-3 w-24 rounded bg-border" />
            </div>
          </div>

          {/* Property information */}
          <div className="min-w-0">

            {/* Status */}
            <div className="mb-5 h-8 w-20 rounded-full bg-primary/15" />

            {/* Property title */}
            <div className="h-9 w-full rounded bg-border sm:h-12 xl:h-14" />

            {/* Location */}
            <div className="mt-4 flex items-center gap-2">
              <div className="size-5 shrink-0 rounded bg-border" />

              <div className="h-5 w-40 max-w-full rounded bg-border" />
            </div>

            {/* Key facts */}
            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-6 sm:gap-6">

              <div className="min-w-0">
                <div className="mb-3 size-6 rounded bg-accent/20" />

                <div className="h-4 w-10 rounded bg-border" />

                <div className="mt-2 h-8 w-32 max-w-full rounded bg-border" />
              </div>

              <div className="min-w-0 border-l border-border pl-4 sm:pl-6">
                <div className="mb-3 size-6 rounded bg-accent/20" />

                <div className="h-4 w-24 max-w-full rounded bg-border" />

                <div className="mt-2 h-6 w-full rounded bg-border" />
              </div>

            </div>

            {/* Contact person */}
            <div className="mt-6">
              <div className="mb-4 h-4 w-28 rounded bg-border" />

              <div className="flex items-center gap-4">
                <div className="size-20 shrink-0 rounded-full bg-border" />

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="h-5 w-36 max-w-full rounded bg-border" />

                  <div className="h-4 w-28 max-w-full rounded bg-border" />

                  <div className="h-4 w-32 max-w-full rounded bg-border" />
                </div>

                <div className="size-11 shrink-0 rounded-full border border-border" />
              </div>
            </div>

            {/* Contact actions */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="h-12 w-full rounded-button bg-primary/15" />

              <div className="h-12 w-full rounded-button border border-border bg-surface" />
            </div>

          </div>
        </div>

        {/* Property description */}
        <div className="mt-10 grid items-start gap-8 border-t border-border pt-8 sm:mt-12 sm:pt-10 lg:mt-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 xl:gap-16">

          {/* About the property */}
          <div className="min-w-0">
            <div className="h-9 w-56 max-w-full rounded bg-border sm:h-11" />

            <div className="mt-5 space-y-3">
              <div className="h-5 w-full rounded bg-border" />

              <div className="h-5 w-4/5 rounded bg-border" />
            </div>

            <div className="mt-4 h-5 w-3/4 rounded bg-border" />

            <div className="mt-8 h-5 w-56 max-w-full rounded bg-border" />
          </div>

          {/* Detailed information */}
          <div className="min-w-0">
            <div className="h-8 w-56 max-w-full rounded bg-border sm:h-9" />

            <div className="mt-5 divide-y divide-border border-y border-border">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-4 py-3.5"
                >
                  <div className="h-5 w-24 max-w-full rounded bg-border" />

                  <div className="ml-auto h-5 w-32 max-w-full rounded bg-border" />
                </div>
              ))}
            </div>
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