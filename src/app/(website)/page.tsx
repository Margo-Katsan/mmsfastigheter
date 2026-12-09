import { Suspense } from "react";

import { Hero } from "@/components/sections/Hero";
import { Statistics } from "@/components/sections/Statistics";
import { FeaturedProperties } from "@/components/sections/FeaturedProperties";
import { Projects } from "@/components/sections/Projects";
import { About } from "@/components/sections/About";
import { ContactCTA } from "@/components/sections/ContactCTA";

import { Container } from "@/components/ui/Container";

import { JsonLd } from "@/components/seo/JsonLd";

import {
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/structured-data";

import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "MMS Fastigheter – Fastigheter i Skåne sedan 1984",
  description:
    "Vi äger, förvaltar och utvecklar bostäder och kommersiella fastigheter i Skåne. Se våra fastigheter och aktuella projekt.",
  path: "/",
  absoluteTitle: true,
});

function StatisticsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="animate-pulse border-y border-border bg-surface"
    >
      <Container>
        <div className="grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col items-center justify-center gap-4 px-6 py-8 lg:flex-row lg:gap-6 lg:py-10"
            >
              <div className="size-9 shrink-0 rounded bg-border" />

              <div className="space-y-3">
                <div className="h-9 w-32 rounded bg-border" />
                <div className="h-4 w-24 rounded bg-border" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function FeaturedPropertiesSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="animate-pulse bg-background py-16 lg:py-24"
    >
      <Container>
        <div className="space-y-4">
          <div className="h-4 w-40 rounded bg-border" />

          <div className="h-10 w-full max-w-xl rounded bg-border" />

          <div className="h-5 w-full max-w-md rounded bg-border" />
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
            >
              <div className="aspect-[4/3] bg-border" />

              <div className="space-y-4 p-6">
                <div className="h-4 w-24 rounded bg-border" />

                <div className="h-7 w-4/5 rounded bg-border" />

                <div className="h-4 w-full rounded bg-border" />

                <div className="h-4 w-2/3 rounded bg-border" />

                <div className="h-10 w-full rounded-button bg-border" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function ProjectsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="animate-pulse border-y border-border bg-surface py-16 lg:py-24"
    >
      <Container>
        <div className="space-y-4">
          <div className="h-4 w-36 rounded bg-border" />

          <div className="h-10 w-full max-w-xl rounded bg-border" />

          <div className="h-5 w-full max-w-md rounded bg-border" />
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-card border border-border bg-background shadow-card"
            >
              <div className="aspect-[16/10] bg-border" />

              <div className="space-y-4 p-6">
                <div className="h-4 w-28 rounded bg-border" />

                <div className="h-7 w-3/4 rounded bg-border" />

                <div className="h-4 w-full rounded bg-border" />

                <div className="h-4 w-4/5 rounded bg-border" />

                <div className="h-10 w-40 rounded-button bg-border" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function Home() {
  return (
    <main className="flex-1">
      <JsonLd data={organizationJsonLd} />
      <JsonLd data={websiteJsonLd} />

      <Hero />

      <Suspense fallback={<StatisticsSkeleton />}>
        <Statistics />
      </Suspense>

      <Suspense fallback={<FeaturedPropertiesSkeleton />}>
        <FeaturedProperties />
      </Suspense>

      <Suspense fallback={<ProjectsSkeleton />}>
        <Projects />
      </Suspense>

      <About />

      <ContactCTA />
    </main>
  );
}