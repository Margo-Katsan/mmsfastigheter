import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import {
  Building2,
  MapPin,
  Search,
  ArrowDown,
} from "lucide-react";

import {
  createWebsiteMetadata,
} from "@/lib/public/seo";

import {
  getWebsiteProperties,
} from "@/lib/public/website";

import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

import { PropertyCatalog } from "@/components/properties/PropertyCatalog";
import { PropertyCatalogSkeleton } from "@/components/properties/PropertyCatalogSkeleton";

import type {
  PropertySearchParams,
} from "@/types/property";

export async function generateMetadata():
  Promise<Metadata> {
  return createWebsiteMetadata({
    title: "Fastigheter till salu och uthyrning",

    description:
      "Utforska våra aktuella fastigheter till salu och uthyrning. Hitta lediga lokaler och nya möjligheter för ditt företag.",

    path: "/fastigheter",
  });
}

type PropertiesPageProps = {
  searchParams: Promise<PropertySearchParams>;
};

async function PropertyOverview() {
  const properties = await getWebsiteProperties();

  const locationCount = new Set(
    properties.map(
      (property) => property.locationSlug
    )
  ).size;

  const statistics = [
    {
      label: "Aktuella fastigheter",
      value: properties.length,
      icon: Building2,
    },
    {
      label: "Orter",
      value: locationCount,
      icon: MapPin,
    },
  ];

  return (
    <div className="min-w-0 lg:border-l lg:border-border lg:pl-8">
      <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        Vårt aktuella utbud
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

              <dd className="font-display text-2xl tabular-nums text-primary sm:text-3xl">
                {item.value.toLocaleString("sv-SE")}
              </dd>
            </div>
          );
        })}
      </dl>

      <Link
        href="#fastighetskatalog"
        className="group flex items-center gap-3 border-b border-border py-2.5 text-primary transition-colors hover:text-accent-dark"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/8 transition-colors group-hover:bg-primary group-hover:text-white">
          <Search
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </span>

        <span className="min-w-0 flex-1 text-sm font-medium sm:text-base">
          Utforska våra fastigheter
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

function PropertyOverviewSkeleton() {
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

            <div className="ml-auto h-7 w-10 shrink-0 rounded bg-border" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PropertiesPage({
  searchParams,
}: PropertiesPageProps) {
  return (
    <main className="flex-1 bg-background">

      {/* Page heading */}
      <section className="border-b border-border bg-surface py-6 sm:py-8 lg:py-10">
        <Container>
          <Breadcrumbs
            items={[{ label: "Fastigheter" }]}
          />

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">

            {/* Introduction */}
            <div className="min-w-0">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Hitta din nästa fastighet
              </p>

              <h1 className="font-display text-4xl leading-tight tracking-tight text-foreground lg:text-5xl">
                Våra fastigheter
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Utforska våra aktuella fastigheter till salu
                och uthyrning i Skåne. Hitta nya möjligheter
                för ditt företag eller nästa investering.
              </p>
            </div>

            {/* Dynamic property overview */}
            <Suspense fallback={<PropertyOverviewSkeleton />}>
              <PropertyOverview />
            </Suspense>

          </div>
        </Container>
      </section>

      {/* Property catalog */}
      <section
        id="fastighetskatalog"
        className="scroll-mt-24 py-8 sm:py-10 lg:py-12"
      >
        <Container>
          <Suspense fallback={<PropertyCatalogSkeleton />}>
            <PropertyCatalog searchParams={searchParams} />
          </Suspense>
        </Container>
      </section>

    </main>
  );
}