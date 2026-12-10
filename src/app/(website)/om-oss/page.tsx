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
      <Container className="pt-6 pb-8 sm:pt-8 sm:pb-10 lg:pt-8 lg:pb-12">

        {/* Breadcrumbs */}
        <div className="h-5 w-28 rounded bg-white/10" />

        {/* Introduction */}
        <div className="mx-auto mt-6 flex max-w-4xl flex-col items-center lg:mt-8">
          <div className="mb-3 h-4 w-40 rounded bg-white/10" />

          <div className="h-10 w-full max-w-2xl rounded bg-white/10 sm:h-12" />

          <div className="mt-4 h-5 w-full max-w-2xl rounded bg-white/10" />

          <div className="mt-2 h-5 w-3/4 max-w-lg rounded bg-white/10" />
        </div>

        {/* Architecture image */}
        <div className="mx-auto mt-7 w-full max-w-4xl lg:mt-8">
          <div className="aspect-[4/3] rounded-card bg-white/10 sm:aspect-video lg:aspect-[2/1]" />

          <div className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-2">
            <div className="h-3 w-56 max-w-full rounded bg-white/10" />

            <div className="h-3 w-24 rounded bg-white/10" />
          </div>
        </div>

      </Container>
    </section>
  );
}

function CompanyStorySkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-background py-12 motion-safe:animate-pulse sm:py-14 lg:py-16"
    >
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-10">

          {/* Company history */}
          <div className="min-w-0">
            <div className="h-4 w-28 rounded bg-border" />

            <div className="mt-4 space-y-3">
              <div className="h-10 w-full max-w-xl rounded bg-border lg:h-12" />

              <div className="h-10 w-4/5 rounded bg-border lg:h-12" />
            </div>

            <div className="mt-5 space-y-3">
              <div className="h-5 w-full rounded bg-border" />

              <div className="h-5 w-4/5 rounded bg-border" />
            </div>
          </div>

          {/* Company facts */}
          <div className="min-w-0 rounded-card border border-primary/10 bg-primary/5 p-5 sm:p-6 lg:p-8">

            <div className="h-4 w-32 rounded bg-border" />

            <div className="mt-4 divide-y divide-primary/10">
              {Array.from({ length: 3 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 py-4 first:pt-2 last:pb-0"
                  >
                    <div className="size-10 shrink-0 rounded-full bg-border" />

                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                      <div className="h-4 w-28 max-w-full rounded bg-border" />

                      <div className="h-8 w-28 max-w-full rounded bg-border" />
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

        </div>
      </Container>
    </section>
  );
}

function CompanyServicesSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="border-y border-border bg-surface py-10 motion-safe:animate-pulse sm:py-12 lg:py-16"
    >
      <Container>

        {/* Section introduction */}
        <div className="grid items-end gap-4 lg:grid-cols-2 lg:gap-8">
          <div className="min-w-0">
            <div className="h-4 w-24 rounded bg-border" />

            <div className="mt-4 h-10 w-72 max-w-full rounded bg-border lg:h-12" />
          </div>

          <div className="max-w-xl space-y-3 lg:pb-1">
            <div className="h-5 w-full rounded bg-border" />

            <div className="h-5 w-3/4 rounded bg-border" />
          </div>
        </div>

        {/* Business areas */}
        <div className="mt-8 grid gap-8 md:grid-cols-3 lg:mt-10 lg:gap-10">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex min-w-0 flex-col border-t border-accent/60 pt-6"
            >

              {/* Service heading */}
              <div className="flex items-center gap-4">
                <div className="size-11 shrink-0 rounded-full bg-border" />

                <div className="h-8 w-32 max-w-full rounded bg-border" />
              </div>

              {/* Service description */}
              <div className="mt-4 space-y-3">
                <div className="h-4 w-full rounded bg-border" />

                <div className="h-4 w-full rounded bg-border" />

                <div className="h-4 w-3/4 rounded bg-border" />
              </div>

              {/* Service link */}
              <div className="mt-auto pt-5">
                <div className="h-5 w-32 rounded bg-border" />
              </div>

            </div>
          ))}
        </div>

      </Container>
    </section>
  );
}

function CompanyTeamSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-background py-12 motion-safe:animate-pulse sm:py-16 lg:py-20"
    >
      <Container>
        <div className="space-y-4">
          <div className="h-4 w-36 rounded bg-border" />

          <div className="h-10 w-full max-w-lg rounded bg-border" />

          <div className="h-5 w-full max-w-xl rounded bg-border" />
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:mt-12 lg:gap-12">
          {Array.from({ length: 2 }).map(
            (_, index) => (
              <div
                key={index}
                className="border-t border-border pt-8"
              >
                <div className="flex items-start gap-5 sm:gap-6">

                  <div className="size-20 shrink-0 rounded-full bg-border sm:size-24" />

                  <div className="min-w-0 flex-1 space-y-3">

                    <div className="h-8 w-48 max-w-full rounded bg-border" />

                    <div className="h-4 w-32 max-w-full rounded bg-border" />

                    <div className="h-4 w-36 max-w-full rounded bg-border" />

                  </div>
                </div>
              </div>
            )
          )}
        </div>

        {/* Tenant services */}
        <div className="mt-12 rounded-card border border-primary/10 bg-primary/5 p-6 sm:p-8 lg:mt-16 lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">

            <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-6">

              <div className="size-14 shrink-0 rounded-full bg-border sm:size-16" />

              <div className="min-w-0 flex-1 space-y-4">

                <div className="h-3 w-36 max-w-full rounded bg-border" />

                <div className="h-8 w-full max-w-md rounded bg-border" />

                <div className="h-4 w-full max-w-lg rounded bg-border" />

                <div className="h-4 w-48 max-w-full rounded bg-border" />

              </div>
            </div>

            <div className="h-12 w-full shrink-0 rounded-button bg-border sm:w-48" />

          </div>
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