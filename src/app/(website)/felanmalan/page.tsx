import { Suspense } from "react";

import type { Metadata } from "next";

import {
  createWebsiteMetadata,
} from "@/lib/public/seo";

import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

import { FaultReportForm } from "@/components/fault-report/FaultReportForm";

import { FaultReportInformation } from "@/components/fault-report/FaultReportInformation";

export async function generateMetadata():
  Promise<Metadata> {
  return createWebsiteMetadata({
    title: "Felanmälan för hyresgäster",

    description:
      "Gör en felanmälan för din bostad eller lokal. Beskriv problemet och bifoga bilder direkt i vårt formulär.",

    path: "/felanmalan",
  });
}

function FaultReportInformationSkeleton() {
  return (
    <aside
      role="status"
      aria-label="Laddar information om felanmälan"
      className="space-y-6 motion-safe:animate-pulse"
    >

      {/* Emergency information */}
      <div className="rounded-card border border-accent/30 bg-accent/10 p-6">
        <div className="size-6 rounded bg-accent/20" />

        <div className="mt-4 h-8 w-40 rounded bg-accent/20" />

        <div className="mt-4 space-y-3">
          <div className="h-4 w-full rounded bg-accent/20" />

          <div className="h-4 w-4/5 rounded bg-accent/20" />

          <div className="h-4 w-full rounded bg-accent/20" />

          <div className="h-4 w-2/3 rounded bg-accent/20" />
        </div>
      </div>

      {/* Instructions */}
      <div className="rounded-card border border-border bg-surface p-6 sm:p-8">
        <div className="h-8 w-44 rounded bg-border" />

        <div className="mt-7 space-y-7">
          {Array.from({ length: 3 }).map(
            (_, index) => (
              <div
                key={index}
                className="flex items-start gap-4"
              >
                <div className="size-11 shrink-0 rounded-full bg-border" />

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="h-4 w-3/4 rounded bg-border" />

                  <div className="h-4 w-full rounded bg-border" />

                  <div className="h-4 w-4/5 rounded bg-border" />
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Alternative contact */}
      <div className="rounded-card bg-primary p-6 sm:p-8">
        <div className="size-8 rounded bg-white/10" />

        <div className="mt-5 h-8 w-48 rounded bg-white/15" />

        <div className="mt-4 space-y-3">
          <div className="h-4 w-full rounded bg-white/10" />

          <div className="h-4 w-4/5 rounded bg-white/10" />
        </div>

        <div className="mt-6 h-14 rounded-button border border-white/20 bg-white/5" />
      </div>

      <span className="sr-only">
        Laddar information om felanmälan...
      </span>
    </aside>
  );
}

export default function FaultReportPage() {
  return (
    <main className="flex-1 bg-background">

      {/* Page heading */}
      <section className="border-b border-border bg-surface py-10 sm:py-14 lg:py-16">
        <Container>
          <Breadcrumbs
            items={[{ label: "Felanmälan" }]}
          />

          <p className="mt-10 mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            För hyresgäster
          </p>

          <h1 className="font-display text-4xl leading-tight text-foreground sm:text-5xl lg:text-6xl">
            Gör en felanmälan.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Har du upptäckt ett fel i din bostad
            eller lokal? Fyll i formuläret nedan
            och beskriv problemet så tydligt
            som möjligt.
          </p>
        </Container>
      </section>

      {/* Fault report content */}
      <section className="py-12 lg:py-20">
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">

            <FaultReportForm />

            <Suspense
              fallback={<FaultReportInformationSkeleton />}
            >
              <FaultReportInformation />
            </Suspense>

          </div>
        </Container>
      </section>
    </main>
  );
}