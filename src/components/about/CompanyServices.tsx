import Link from "next/link";

import {
  Building2,
  KeyRound,
  Layers,
  ArrowUpRight,
} from "lucide-react";

import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

export async function CompanyServices() {
  const settings = await getPublicSiteSettings();

  const region = settings?.region?.trim();

  const regionText = region
    ? ` i ${region}`
    : "";

  const services = [
    {
      id: "ownership",
      title: "Äga",
      description:
        `Vi äger bostadsfastigheter och kommersiella fastigheter${regionText} med ett långsiktigt perspektiv.`,
      icon: Building2,
      href: "/fastigheter",
      linkLabel: "Våra fastigheter",
    },
    {
      id: "management",
      title: "Förvalta",
      description:
        "Vi förvaltar våra fastigheter i egen regi och erbjuder en direkt kontakt för våra hyresgäster.",
      icon: KeyRound,
      href: "/kontakt",
      linkLabel: "Kontakta oss",
    },
    {
      id: "development",
      title: "Utveckla",
      description:
        settings?.development?.trim() ||
        "Vi utvecklar bostadsprojekt och arbetar med detaljplansändringar för att skapa nya möjligheter.",
      icon: Layers,
      href: "/projekt",
      linkLabel: "Våra projekt",
    },
  ] as const;

  return (
    <section
      aria-label="Vår verksamhet"
      className="border-y border-border bg-surface py-12 sm:py-16 lg:py-20"
    >
      <Container>

        <SectionHeading
          eyebrow="Vad vi gör"
          title="Vår verksamhet"
          description={`Tre centrala delar av vårt arbete med fastigheter${regionText}.`}
        />

        <div className="mt-10 grid gap-8 md:grid-cols-3 lg:mt-12 lg:gap-12">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <article
                key={service.id}
                className="group flex min-w-0 flex-col border-t border-accent/60 pt-8"
              >
                {/* Service icon */}
                <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
                  <Icon
                    size={25}
                    strokeWidth={1.5}
                    className="text-primary"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-5 font-display text-2xl leading-tight text-foreground sm:text-3xl">
                  {service.title}
                </h3>

                <p className="mt-3 whitespace-pre-line break-words text-base leading-relaxed text-muted">
                  {service.description}
                </p>

                <div className="mt-auto pt-6">
                  <Link
                    href={service.href}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:underline"
                  >
                    {service.linkLabel}

                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="shrink-0 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                    />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

      </Container>
    </section>
  );
}