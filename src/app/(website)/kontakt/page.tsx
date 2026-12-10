import Link from "next/link";

import {
  Phone,
  Mail,
  Wrench,
  ArrowDown,
  ArrowUpRight,
} from "lucide-react";

import type { Metadata } from "next";

import {
  createWebsiteMetadata,
} from "@/lib/public/seo";
import { Suspense } from "react";

import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

import { ContactInformation } from "@/components/contact/ContactInformation";
import { ContactFormSection } from "@/components/contact/ContactFormSection";

export async function generateMetadata():
  Promise<Metadata> {
  return createWebsiteMetadata({
    title: "Kontakt",

    description:
      "Kontakta oss för frågor om fastigheter, uthyrning, försäljning och utvecklingsprojekt.",

    path: "/kontakt",
  });
}

type ContactPageProps = {
  searchParams: Promise<{
    objekt?: string | string[];
  }>;
};

function ContactInformationSkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar kontaktuppgifter"
      className="space-y-6 motion-safe:animate-pulse"
    >
      <div className="space-y-3">
        <div className="h-9 w-48 rounded bg-border" />

        <div className="h-4 w-full rounded bg-border" />
      </div>

      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="rounded-card border border-border bg-surface p-6 shadow-card"
        >
          <div className="flex items-center gap-4">
            <div className="size-16 shrink-0 rounded-full bg-border" />

            <div className="min-w-0 flex-1 space-y-3">
              <div className="h-5 w-3/4 rounded bg-border" />

              <div className="h-4 w-2/3 rounded bg-border" />

              <div className="h-4 w-full rounded bg-border" />
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-border pt-5">
            <div className="h-4 w-full rounded bg-border" />

            <div className="h-4 w-4/5 rounded bg-border" />
          </div>
        </div>
      ))}

      <div className="rounded-card bg-primary p-6 sm:p-8">
        <div className="size-12 rounded-full bg-white/10" />

        <div className="mt-5 h-8 w-3/4 rounded bg-white/15" />

        <div className="mt-4 space-y-3">
          <div className="h-4 w-full rounded bg-white/10" />

          <div className="h-4 w-4/5 rounded bg-white/10" />
        </div>

        <div className="mt-6 h-11 rounded-button bg-white/15" />
      </div>

      <span className="sr-only">
        Laddar kontaktuppgifter...
      </span>
    </div>
  );
}

function ContactFormSkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar kontaktformulär"
      className="rounded-card border border-border bg-surface p-8 shadow-card motion-safe:animate-pulse"
    >
      <div className="size-12 rounded-full bg-border" />

      <div className="mt-6 h-8 w-3/4 rounded bg-border" />

      <div className="mt-4 h-4 w-full rounded bg-border" />

      <div className="mt-8 space-y-6">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index}>
            <div className="mb-2 h-3 w-24 rounded bg-border" />

            <div className="h-12 rounded-button bg-background" />
          </div>
        ))}

        <div className="h-36 rounded-button bg-background" />

        <div className="h-5 w-3/4 rounded bg-border" />

        <div className="h-13 rounded-button bg-primary/15" />
      </div>

      <span className="sr-only">
        Laddar kontaktformulär...
      </span>
    </div>
  );
}

export default function ContactPage({
  searchParams,
}: ContactPageProps) {
  const quickLinks = [
    {
      label: "Kontakta en medarbetare",
      href: "#kontaktuppgifter",
      icon: Phone,
      external: false,
    },
    {
      label: "Skicka en förfrågan",
      href: "#kontaktformular",
      icon: Mail,
      external: false,
    },
    {
      label: "Gör en felanmälan",
      href: "/felanmalan",
      icon: Wrench,
      external: true,
    },
  ];

  return (
    <main className="flex-1 bg-background">

      {/* Page heading */}
      <section className="border-b border-border bg-surface py-6 sm:py-8 lg:py-10">
        <Container>
          <Breadcrumbs
            items={[{ label: "Kontakt" }]}
          />

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-2 lg:gap-8">

            {/* Introduction */}
            <div className="min-w-0">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Personlig kontakt
              </p>

              <h1 className="font-display text-4xl leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                Låt oss prata fastigheter.
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Har du frågor om våra fastigheter,
                lediga lokaler eller utvecklingsprojekt?
                Kontakta oss så hjälper vi dig vidare.
              </p>
            </div>

            {/* Quick contact navigation */}
            <nav
  aria-label="Kontaktalternativ"
  className="min-w-0 lg:border-l lg:border-border lg:pl-8"
>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-accent-dark">
                Hur kan vi hjälpa dig?
              </p>

              <ul className="divide-y divide-border border-y border-border">
                {quickLinks.map((item) => {
                  const Icon = item.icon;

                  const DirectionIcon = item.external
                    ? ArrowUpRight
                    : ArrowDown;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="group flex items-center gap-3 py-2.5 text-primary transition-colors hover:text-accent-dark"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/8 transition-colors group-hover:bg-primary group-hover:text-white">
                          <Icon
                            size={20}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                        </span>

                        <span className="min-w-0 flex-1 text-sm font-medium sm:text-base">
                          {item.label}
                        </span>

                        <DirectionIcon
                          size={18}
                          strokeWidth={1.5}
                          className="shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

          </div>
        </Container>
      </section>

      {/* Contact content */}
      <section className="py-8 sm:py-10 lg:py-12">
        <Container>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">

            {/* Contact information */}
            <div
              id="kontaktuppgifter"
              className="min-w-0 scroll-mt-28"
            >
              <Suspense
                fallback={<ContactInformationSkeleton />}
              >
                <ContactInformation />
              </Suspense>
            </div>

            {/* Contact form */}
            <div
              id="kontaktformular"
              className="min-w-0 scroll-mt-28"
            >
              <Suspense
                fallback={<ContactFormSkeleton />}
              >
                <ContactFormSection
                  searchParams={searchParams}
                />
              </Suspense>
            </div>

          </div>
        </Container>
      </section>

    </main>
  );
}