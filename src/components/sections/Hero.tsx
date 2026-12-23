import { Suspense } from "react";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/Button";
import { PropertySearch } from "../ui/PropertySearch";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

async function HeroHeading() {
  const settings = await getPublicSiteSettings();

  const region = settings?.region?.trim();
  const established = settings?.established;

  return (
    <h1 className="font-display text-4xl leading-[1.12] tracking-tight text-foreground sm:text-5xl xl:text-6xl">
      Fastigheter

      {region && ` i ${region}`}

      {established && (
        <> sedan {established}</>
      )}
      .
    </h1>
  );
}

function HeroHeadingSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="space-y-3 motion-safe:animate-pulse"
    >
      <div className="h-10 w-full rounded bg-border sm:h-12 xl:h-14" />

      <div className="h-10 w-4/5 rounded bg-border sm:h-12 xl:h-14" />

      <div className="h-10 w-3/5 rounded bg-border sm:h-12 xl:h-14" />
    </div>
  );
}

function PropertySearchSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-4 rounded-card border border-border bg-surface p-4 shadow-elevated motion-safe:animate-pulse sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-center lg:gap-0 lg:p-5"
    >
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-button bg-background p-4 lg:rounded-none lg:border-r lg:border-border lg:bg-transparent lg:px-6 lg:py-2"
        >
          <div className="size-6 shrink-0 rounded bg-border" />

          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-24 max-w-full rounded bg-border" />

            <div className="h-4 w-32 max-w-full rounded bg-border" />
          </div>
        </div>
      ))}

      <div className="lg:pl-5">
        <div className="h-12 w-full rounded-button bg-primary/15 lg:w-36" />
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative bg-background">
      <Container className="pt-10 pb-12 lg:pt-14 lg:pb-16">

        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">

          {/* Content */}
          <div className="relative z-10 min-w-0">
            <Suspense fallback={<HeroHeadingSkeleton />}>
              <HeroHeading />
            </Suspense>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Vi äger och förvaltar bostäder och
              kommersiella fastigheter i egen regi.
              Vi arbetar även med bostadsprojekt
              och fastighetsutveckling.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/fastigheter"
                className={buttonStyles({
                  size: "lg",
                })}
              >
                Se våra fastigheter

                <ArrowRight
                  size={18}
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/om-oss"
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                })}
              >
                Om oss
              </Link>
            </div>
          </div>

          {/* Architecture image */}
<div className="relative aspect-[4/3] overflow-hidden rounded-card bg-primary/10 lg:aspect-[5/4]">
  <Image
    src="/images/hero-building.jpg"
    alt="Arkitekturvisualisering av en fastighet med tegel- och glasfasad"
    fill
    loading="eager"
    fetchPriority="high"
    sizes="
      (min-width: 1280px) 610px,
      (min-width: 1024px) calc(52.5vw - 63px),
      (min-width: 640px) calc(100vw - 48px),
      calc(100vw - 32px)
    "
    className="object-cover"
  />
</div>

        </div>

        {/* Property search */}
        <div className="relative z-20 mt-8 lg:mt-10">
          <Suspense fallback={<PropertySearchSkeleton />}>
            <PropertySearch />
          </Suspense>
        </div>

      </Container>
    </section>
  );
}