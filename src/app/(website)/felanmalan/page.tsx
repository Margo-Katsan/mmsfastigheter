import { Suspense } from "react";

import type { Metadata } from "next";

import { Info } from "lucide-react";

import {
  createWebsiteMetadata,
} from "@/lib/public/seo";

import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

import { FaultReportForm } from "@/components/fault-report/FaultReportForm";

import { FaultReportInformation } from "@/components/fault-report/FaultReportInformation";

export async function generateMetadata(): Promise<Metadata> {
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
      className="min-w-0 space-y-5 motion-safe:animate-pulse"
    >

      {/* Instructions */}
      <div className="rounded-card border border-border bg-surface p-6">
        <div className="h-8 w-44 max-w-full rounded bg-border" />

        <div className="mt-6 space-y-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex items-start gap-3"
            >
              <div className="size-10 shrink-0 rounded-full bg-border" />

              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-3/4 rounded bg-border" />

                <div className="h-4 w-full rounded bg-border" />

                <div className="h-4 w-4/5 rounded bg-border" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Alternative contact */}
      <div className="rounded-card bg-primary p-6">
        <div className="flex items-center gap-3">
          <div className="size-6 shrink-0 rounded bg-white/10" />

          <div className="h-8 w-48 max-w-full rounded bg-white/15" />
        </div>

        <div className="mt-4 space-y-2">
          <div className="h-4 w-full rounded bg-white/10" />

          <div className="h-4 w-4/5 rounded bg-white/10" />
        </div>

        <div className="mt-5 h-12 rounded-button border border-white/30 bg-white/5" />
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
      <section
        aria-labelledby="fault-report-heading"
        className="border-b border-border bg-surface py-6 sm:py-8 lg:py-8"
      >
        <Container>
          <Breadcrumbs
            items={[{ label: "Felanmälan" }]}
          />

          <div className="mt-6 grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">

            {/* Introduction */}
            <div className="min-w-0">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                För hyresgäster
              </p>

              <h1
                id="fault-report-heading"
                className="font-display text-4xl leading-[1.15] tracking-tight text-foreground lg:text-5xl"
              >
                Gör en felanmälan.
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Har du upptäckt ett fel i din bostad
                eller lokal? Fyll i formuläret nedan
                och beskriv problemet så tydligt
                som möjligt.
              </p>
            </div>

            {/* Emergency information */}
            <aside
              aria-labelledby="emergency-heading"
              className="rounded-card border border-accent/30 bg-accent/10 p-5 sm:p-6"
            >
              <div className="flex items-center gap-3">
                <Info
                  size={22}
                  strokeWidth={1.5}
                  className="shrink-0 text-primary"
                  aria-hidden="true"
                />

                <h2
                  id="emergency-heading"
                  className="font-display text-xl leading-tight text-foreground sm:text-2xl"
                >
                  Vid akut fara
                </h2>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                Vid brand, allvarlig olycka eller
                omedelbar fara för liv, ring{" "}
                <a
                  href="tel:112"
                  className="font-semibold text-primary underline underline-offset-2"
                >
                  112
                </a>
                .
              </p>

              <p className="mt-2 text-sm leading-relaxed text-muted">
                Använd inte formuläret vid situationer
                som kräver omedelbar hjälp.
              </p>
            </aside>

          </div>
        </Container>
      </section>

      {/* Fault report content */}
      <section className="py-8 sm:py-10 lg:py-10">
        <Container>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">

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