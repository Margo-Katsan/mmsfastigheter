import { Suspense } from "react";

import { Hero } from "@/components/sections/Hero";
import { Statistics } from "@/components/sections/Statistics";
import { FeaturedProperties } from "@/components/sections/FeaturedProperties";
import { Projects } from "@/components/sections/Projects";
import { About } from "@/components/sections/About";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { ContactCTASkeleton } from "@/components/sections/ContactCTASkeleton";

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
      className="border-y border-border bg-surface motion-safe:animate-pulse"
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
      className="bg-background py-16 motion-safe:animate-pulse lg:py-24"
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
      className="border-y border-border bg-surface py-16 motion-safe:animate-pulse lg:py-24"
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

function AboutSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-background py-16 motion-safe:animate-pulse lg:py-24"
    >
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

          <div className="relative pb-8 pr-6 sm:pr-10">
            <div className="aspect-[5/4] rounded-card bg-border lg:aspect-[4/5]" />

            <div className="absolute right-0 bottom-0 rounded-card bg-primary px-8 py-6 sm:px-12 sm:py-8">
              <div className="h-14 w-24 rounded bg-white/15" />

              <div className="my-4 h-px w-10 bg-accent" />

              <div className="h-4 w-28 rounded bg-white/15" />
            </div>
          </div>

          <div className="space-y-5">
            <div className="h-4 w-40 rounded bg-border" />

            <div className="h-12 w-full rounded bg-border" />

            <div className="h-12 w-4/5 rounded bg-border" />

            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-4 w-full rounded bg-border"
              />
            ))}

            <div className="h-12 w-40 rounded-button bg-border" />

            <div className="mt-10 flex items-center gap-4 border-t border-border pt-8">
              <div className="size-20 shrink-0 rounded-full bg-border" />

              <div className="flex-1 space-y-3">
                <div className="h-5 w-40 max-w-full rounded bg-border" />

                <div className="h-4 w-28 max-w-full rounded bg-border" />
              </div>
            </div>
          </div>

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

      <Suspense fallback={<AboutSkeleton />}>
        <About />
      </Suspense>

      <Suspense fallback={<ContactCTASkeleton />}>
        <ContactCTA />
      </Suspense>
    </main>
  );
}