import { Suspense } from "react";

import type { Metadata } from "next";

import {
  createWebsiteMetadata,
} from "@/lib/public/seo";

import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProjectCard } from "@/components/ui/ProjectCard";

import { ContactCTA } from "@/components/sections/ContactCTA";
import { ContactCTASkeleton } from "@/components/sections/ContactCTASkeleton";

import {
  getWebsiteProjects,
} from "@/lib/public/website";

export async function generateMetadata():
  Promise<Metadata> {
  return createWebsiteMetadata({
    title: "Våra projekt och fastighetsutveckling",

    description:
      "Upptäck våra bostadsprojekt och utvecklingsmöjligheter. Vi arbetar med långsiktig fastighetsutveckling.",

    path: "/projekt",
  });
}

async function ProjectListings() {
  const projects = await getWebsiteProjects();

  return (
    <section className="py-12 lg:py-20">
      <Container>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl text-foreground">
            Pågående projekt
          </h2>

          <span className="text-sm text-muted">
            {projects.length} projekt
          </span>
        </div>

        {projects.length > 0 ? (
          <div className="mt-8 grid gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-card border border-border bg-surface px-6 py-12 text-center shadow-card sm:px-10">
            <h3 className="font-display text-2xl text-foreground">
              Inga aktuella projekt
            </h3>

            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
              Just nu har vi inga publicerade projekt.
              Kontakta oss gärna för mer information
              om kommande utvecklingsmöjligheter.
            </p>
          </div>
        )}
      </Container>
    </section>
  );
}

function ProjectListingsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="py-12 motion-safe:animate-pulse lg:py-20"
    >
      <Container>
        <div className="flex items-center justify-between gap-4">
          <div className="h-9 w-56 rounded bg-border" />

          <div className="h-4 w-16 rounded bg-border" />
        </div>

        <div className="mt-8 grid gap-6">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
            >
              <div className="aspect-[16/10] bg-border" />

              <div className="space-y-4 p-6 sm:p-8">
                <div className="h-4 w-28 rounded bg-border" />

                <div className="h-8 w-3/4 rounded bg-border" />

                <div className="h-4 w-full rounded bg-border" />

                <div className="h-4 w-4/5 rounded bg-border" />

                <div className="h-4 w-2/3 rounded bg-border" />

                <div className="mt-6 h-11 w-40 rounded-button bg-border" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function ProjectsPage() {
  return (
    <main className="flex-1 bg-background">

      {/* Page heading */}
      <section className="border-b border-border bg-surface py-10 sm:py-14 lg:py-16">
        <Container>
          <Breadcrumbs
            items={[{ label: "Projekt" }]}
          />

          <p className="mt-10 mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Fastighetsutveckling
          </p>

          <h1 className="max-w-4xl font-display text-4xl leading-tight text-foreground sm:text-5xl lg:text-6xl">
            Projekt och utvecklingsmöjligheter.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Vi utvecklar bostadsprojekt och arbetar
            löpande med detaljplansändringar för att
            skapa nya möjligheter i Skåne.
          </p>
        </Container>
      </section>

      {/* Project listings */}
      <Suspense fallback={<ProjectListingsSkeleton />}>
        <ProjectListings />
      </Suspense>

      {/* Contact CTA */}
      <Suspense fallback={<ContactCTASkeleton />}>
        <ContactCTA />
      </Suspense>

    </main>
  );
}