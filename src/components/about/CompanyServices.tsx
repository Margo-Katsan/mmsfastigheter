import Link from "next/link";

import {
  Building2,
  KeyRound,
  Layers,
  ArrowUpRight,
} from "lucide-react";

import { Container } from "@/components/ui/Container";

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
      aria-labelledby="company-services-heading"
      className="border-y border-border bg-surface py-10 sm:py-12 lg:py-16"
    >
      <Container>

        {/* Section introduction */}
        <div className="grid items-end gap-4 lg:grid-cols-2 lg:gap-8">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Vad vi gör
            </p>

            <h2
              id="company-services-heading"
              className="mt-4 font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              Vår verksamhet
            </h2>
          </div>

          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg lg:pb-1">
            Tre centrala delar av vårt arbete
            med fastigheter{regionText}.
          </p>
        </div>

        {/* Business areas */}
        <div className="mt-8 grid gap-8 md:grid-cols-3 lg:mt-10 lg:gap-10">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <article
                key={service.id}
                className="group flex min-w-0 flex-col border-t border-accent/60 pt-6"
              >

                {/* Service heading */}
                <div className="flex items-center gap-4">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Icon
                      size={23}
                      strokeWidth={1.5}
                      className="text-primary"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="min-w-0 break-words font-display text-2xl leading-tight tracking-tight text-foreground sm:text-3xl">
                    {service.title}
                  </h3>
                </div>

                {/* Service description */}
                <p className="mt-4 whitespace-pre-line break-words text-base leading-relaxed text-muted">
                  {service.description}
                </p>

                {/* Service link */}
                <div className="mt-auto pt-5">
                  <Link
                    href={service.href}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-accent-dark hover:underline"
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