import { Suspense } from "react";

import type { Metadata } from "next";

import {
  createWebsiteMetadata,
} from "@/lib/public/seo";

import { Container } from "@/components/ui/Container";

import { AboutHero } from "@/components/about/AboutHero";
import { CompanyStory } from "@/components/about/CompanyStory";
import { CompanyServices } from "@/components/about/CompanyServices";
import { CompanyTeam } from "@/components/about/CompanyTeam";

import { Statistics } from "@/components/sections/Statistics";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { ContactCTASkeleton } from "@/components/sections/ContactCTASkeleton";

export async function generateMetadata():
  Promise<Metadata> {
  return createWebsiteMetadata({
    title: "Om oss",

    description:
      "Lär känna vårt företag och vårt arbete med långsiktig fastighetsförvaltning och fastighetsutveckling.",

    path: "/om-oss",
  });
}

function AboutHeroSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-primary-dark motion-safe:animate-pulse"
    >
      <Container className="pt-8 pb-12 lg:pt-10 lg:pb-16">
        <div className="h-4 w-24 rounded bg-white/10" />

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-6">
            <div className="h-4 w-48 rounded bg-white/10" />

            <div className="h-14 w-full rounded bg-white/10" />

            <div className="h-14 w-4/5 rounded bg-white/10" />

            <div className="space-y-3">
              <div className="h-5 w-full rounded bg-white/10" />

              <div className="h-5 w-4/5 rounded bg-white/10" />

              <div className="h-5 w-2/3 rounded bg-white/10" />
            </div>

            <div className="h-12 w-40 rounded-button bg-white/15" />

            <div className="h-4 w-48 rounded bg-white/10" />
          </div>

          <div className="aspect-[4/3] rounded-card bg-white/10" />
        </div>
      </Container>
    </section>
  );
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

function CompanyStorySkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-background py-16 motion-safe:animate-pulse lg:py-24"
    >
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

          <div className="relative pb-8 pr-6 sm:pr-10">
            <div className="aspect-[4/3] rounded-card bg-border" />

            <div className="absolute right-0 bottom-0 rounded-card bg-primary px-8 py-6 sm:px-10 sm:py-8">
              <div className="h-14 w-24 rounded bg-white/15" />

              <div className="my-4 h-px w-10 bg-accent" />

              <div className="h-4 w-28 rounded bg-white/15" />
            </div>
          </div>

          <div className="space-y-5">
            <div className="h-4 w-28 rounded bg-border" />

            <div className="h-12 w-full rounded bg-border" />

            <div className="h-12 w-3/4 rounded bg-border" />

            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-4 w-full rounded bg-border"
                />
              ))}

              <div className="h-4 w-2/3 rounded bg-border" />
            </div>

            <div className="mt-8 border-l-2 border-accent pl-6">
              <div className="h-8 w-4/5 rounded bg-border" />
            </div>
          </div>

        </div>
      </Container>
    </section>
  );
}

function CompanyTeamSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-background py-16 motion-safe:animate-pulse lg:py-24"
    >
      <Container>
        <div className="space-y-4">
          <div className="h-4 w-36 rounded bg-border" />

          <div className="h-10 w-full max-w-lg rounded bg-border" />

          <div className="h-5 w-full max-w-xl rounded bg-border" />
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8"
            >
              <div className="flex items-center gap-4">
                <div className="size-16 shrink-0 rounded-full bg-border sm:size-20" />

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="h-5 w-full rounded bg-border" />

                  <div className="h-4 w-3/4 rounded bg-border" />

                  <div className="h-4 w-full rounded bg-border" />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="h-4 w-full rounded bg-border" />

                <div className="h-4 w-4/5 rounded bg-border" />

                <div className="h-4 w-2/3 rounded bg-border" />
              </div>

              <div className="mt-6 h-11 w-full rounded-button bg-border" />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function CompanyServicesSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="border-y border-border bg-surface py-16 motion-safe:animate-pulse lg:py-24"
    >
      <Container>
        <div className="space-y-4">
          <div className="h-4 w-24 rounded bg-border" />

          <div className="h-10 w-64 max-w-full rounded bg-border" />

          <div className="h-5 w-full max-w-xl rounded bg-border" />
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-card border border-border bg-background p-6 sm:p-8"
            >
              <div className="size-14 rounded-card bg-border" />

              <div className="mt-8 h-9 w-32 rounded bg-border" />

              <div className="mt-4 space-y-3">
                <div className="h-4 w-full rounded bg-border" />

                <div className="h-4 w-full rounded bg-border" />

                <div className="h-4 w-2/3 rounded bg-border" />
              </div>

              <div className="mt-8 border-t border-border pt-5">
                <div className="h-4 w-32 rounded bg-border" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function AboutPage() {
  return (
    <main className="flex-1">

      <Suspense fallback={<AboutHeroSkeleton />}>
        <AboutHero />
      </Suspense>

      <Suspense fallback={<StatisticsSkeleton />}>
        <Statistics />
      </Suspense>

      <Suspense fallback={<CompanyStorySkeleton />}>
        <CompanyStory />
      </Suspense>

      <Suspense fallback={<CompanyServicesSkeleton />}>
        <CompanyServices />
      </Suspense>

      <Suspense fallback={<CompanyTeamSkeleton />}>
        <CompanyTeam />
      </Suspense>

      <Suspense fallback={<ContactCTASkeleton />}>
        <ContactCTA />
      </Suspense>

    </main>
  );
}