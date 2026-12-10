import { Suspense } from "react";
import Link from "next/link";

import type { Metadata } from "next";

import {
  HardHat,
  Building2,
  MapPin,
  Layers,
  ArrowDown,
} from "lucide-react";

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

async function ProjectOverview() {
  const projects = await getWebsiteProjects();

  const locationCount = new Set(
    projects.map(
      (project) => project.locationSlug
    )
  ).size;

  const hasCompleteApartmentData =
    projects.length > 0 &&
    projects.every(
      (project) =>
        typeof project.apartments === "number"
    );

  const apartmentCount = projects.reduce(
    (total, project) =>
      total + (project.apartments ?? 0),
    0
  );

  const isApproximate = projects.some(
    (project) => project.apartmentsApproximate
  );

  const statistics = [
    {
      label: "Aktuella projekt",
      value: projects.length.toLocaleString("sv-SE"),
      icon: HardHat,
    },
    hasCompleteApartmentData && apartmentCount > 0
      ? {
          label: "Planerade bostäder",
          value: `${
            isApproximate ? "≈ " : ""
          }${apartmentCount.toLocaleString("sv-SE")}`,
          icon: Building2,
        }
      : {
          label: "Orter",
          value: locationCount.toLocaleString("sv-SE"),
          icon: MapPin,
        },
  ];

  return (
    <div className="min-w-0 lg:border-l lg:border-border lg:pl-8">
      <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        Vår projektutveckling
      </h2>

      <dl className="divide-y divide-border border-y border-border">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center gap-3 py-2.5"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/8">
                <Icon
                  size={19}
                  strokeWidth={1.5}
                  className="text-primary"
                  aria-hidden="true"
                />
              </div>

              <dt className="min-w-0 flex-1 text-sm text-muted sm:text-base">
                {item.label}
              </dt>

              <dd className="shrink-0 font-display text-2xl tabular-nums text-primary sm:text-3xl">
                {item.value}
              </dd>
            </div>
          );
        })}
      </dl>

      <Link
        href="#projektlista"
        className="group flex items-center gap-3 border-b border-border py-2.5 text-primary transition-colors hover:text-accent-dark"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/8 transition-colors group-hover:bg-primary group-hover:text-white">
          <Layers
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </span>

        <span className="min-w-0 flex-1 text-sm font-medium sm:text-base">
          Utforska våra projekt
        </span>

        <ArrowDown
          size={17}
          strokeWidth={1.5}
          className="shrink-0 transition-transform motion-safe:group-hover:translate-y-0.5"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}

function ProjectOverviewSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="min-w-0 motion-safe:animate-pulse lg:border-l lg:border-border lg:pl-8"
    >
      <div className="mb-4 h-4 w-44 rounded bg-border" />

      <div className="divide-y divide-border border-y border-border">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-3 py-2.5"
          >
            <div className="size-9 shrink-0 rounded-full bg-border" />

            <div className="h-4 w-40 max-w-full rounded bg-border" />

            <div className="ml-auto h-7 w-12 shrink-0 rounded bg-border" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function ProjectListings() {
  const projects = await getWebsiteProjects();

  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <Container>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl text-foreground">
            Pågående projekt
          </h2>

          <span className="shrink-0 text-sm text-muted">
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
      className="py-8 motion-safe:animate-pulse sm:py-10 lg:py-12"
    >
      <Container>
        <div className="flex items-center justify-between gap-4">
          <div className="h-9 w-56 max-w-full rounded bg-border" />

          <div className="h-4 w-16 shrink-0 rounded bg-border" />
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
      <section className="border-b border-border bg-surface py-6 sm:py-8 lg:py-10">
        <Container>
          <Breadcrumbs
            items={[{ label: "Projekt" }]}
          />

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">

            {/* Introduction */}
            <div className="min-w-0">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Fastighetsutveckling
              </p>

              <h1 className="break-words font-display text-4xl leading-tight tracking-tight text-foreground lg:text-5xl">
                Vi utvecklar framtidens fastigheter.
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Vi utvecklar bostadsprojekt och arbetar
                löpande med detaljplansändringar för att
                skapa nya möjligheter i Skåne.
              </p>
            </div>

            {/* Dynamic project overview */}
            <Suspense fallback={<ProjectOverviewSkeleton />}>
              <ProjectOverview />
            </Suspense>

          </div>
        </Container>
      </section>

      {/* Project listings */}
      <div
        id="projektlista"
        className="scroll-mt-24"
      >
        <Suspense fallback={<ProjectListingsSkeleton />}>
          <ProjectListings />
        </Suspense>
      </div>

      {/* Contact CTA */}
      <Suspense fallback={<ContactCTASkeleton />}>
        <ContactCTA />
      </Suspense>

    </main>
  );
}