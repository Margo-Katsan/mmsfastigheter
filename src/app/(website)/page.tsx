import { Suspense } from "react";

import type { Metadata } from "next";

import { Hero } from "@/components/sections/Hero";
import { Statistics } from "@/components/sections/Statistics";
import { FeaturedProperties } from "@/components/sections/FeaturedProperties";
import { Projects } from "@/components/sections/Projects";
import { About } from "@/components/sections/About";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { ContactCTASkeleton } from "@/components/sections/ContactCTASkeleton";

import { Container } from "@/components/ui/Container";

import {
  HomepageStructuredData,
} from "@/components/seo/HomepageStructuredData";

import {
  getHomepageMetadata,
} from "@/lib/public/seo";

export async function generateMetadata(): Promise<Metadata> {
  return getHomepageMetadata();
}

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
      className="bg-background py-10 motion-safe:animate-pulse sm:py-12 lg:py-16"
    >
      <Container>

        {/* Section heading */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="h-9 w-full max-w-3xl rounded bg-border sm:h-12 lg:h-15" />

          <div className="h-5 w-36 shrink-0 rounded bg-border" />
        </div>

        {/* Property cards */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
      className="border-y border-border bg-surface py-10 motion-safe:animate-pulse sm:py-12 lg:py-16"
    >
      <Container>

        {/* Section heading */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="h-9 w-full max-w-xl rounded bg-border sm:h-12 lg:h-15" />

          <div className="h-5 w-28 shrink-0 rounded bg-border" />
        </div>

        {/* Project cards */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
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
      className="bg-background py-10 motion-safe:animate-pulse sm:py-12 lg:py-16"
    >
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">

          {/* Company image */}
          <div className="relative min-w-0 pb-6 pr-5 sm:pb-8 sm:pr-8">
            <div className="aspect-[5/4] rounded-card bg-border lg:aspect-[4/5]" />

            {/* Company heritage */}
            <div className="absolute right-0 bottom-0 max-w-[85%] rounded-card bg-primary px-6 py-5 shadow-elevated sm:px-10 sm:py-7">
              <div className="h-10 w-24 rounded bg-white/15 sm:h-15 sm:w-36" />

              <div className="my-3 h-px w-8 bg-accent sm:my-4 sm:w-10" />

              <div className="h-4 w-28 max-w-full rounded bg-white/15 sm:w-36" />
            </div>
          </div>

          {/* Company information */}
          <div className="min-w-0">

            {/* Eyebrow */}
            <div className="mb-4 h-4 w-40 max-w-full rounded bg-border" />

            {/* Heading */}
            <div className="space-y-2">
              <div className="h-9 w-full rounded bg-border sm:h-12 lg:h-14" />

              <div className="h-9 w-4/5 rounded bg-border sm:h-12 lg:h-14" />
            </div>

            {/* Company description */}
            <div className="mt-5 space-y-3">
              <div className="h-5 w-full rounded bg-border" />

              <div className="h-5 w-full rounded bg-border" />

              <div className="h-5 w-3/4 rounded bg-border" />
            </div>

            {/* Development description */}
            <div className="mt-4 space-y-3">
              <div className="h-4 w-full rounded bg-border" />

              <div className="h-4 w-full rounded bg-border" />

              <div className="h-4 w-2/3 rounded bg-border" />
            </div>

            {/* About button */}
            <div className="mt-7 h-12 w-44 rounded-button bg-border" />

            {/* Project contact */}
            <div className="mt-8 border-t border-border pt-6">
              <div className="mb-4 h-5 w-32 rounded bg-border" />

              <div className="flex items-center gap-4">
                <div className="size-20 shrink-0 rounded-full bg-border" />

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="h-5 w-40 max-w-full rounded bg-border" />

                  <div className="h-4 w-28 max-w-full rounded bg-border" />

                  <div className="h-4 w-36 max-w-full rounded bg-border" />
                </div>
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

      <Suspense fallback={null}>
        <HomepageStructuredData />
      </Suspense>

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