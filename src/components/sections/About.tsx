import Image from "next/image";
import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { ContactCard } from "@/components/ui/ContactCard";
import { buttonStyles } from "@/components/ui/Button";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

import {
  getPublicProjectContact,
} from "@/lib/public/project-contact";

export async function About() {
  const [settings, contact] = await Promise.all([
    getPublicSiteSettings(),
    getPublicProjectContact(),
  ]);

  if (!settings) {
    return null;
  }

  return (
    <section
      id="om-oss"
      aria-labelledby="about-heading"
      className="bg-background py-10 sm:py-12 lg:py-16"
    >
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">

          {/* Company image */}
          <div className="relative min-w-0 pb-6 pr-5 sm:pb-8 sm:pr-8">
            <div className="relative aspect-[5/4] overflow-hidden rounded-card bg-primary/10 lg:aspect-[4/5]">
              <Image
                src="/images/commercial-street.jpg"
                alt="Traditionella fastigheter längs en gata"
                fill
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            {/* Company heritage */}
            <div className="absolute right-0 bottom-0 max-w-[85%] rounded-card bg-primary px-6 py-5 text-white shadow-elevated sm:px-10 sm:py-7">
              <p className="font-display text-4xl leading-none tracking-tight sm:text-6xl">
                {settings.established}
              </p>

              <div
                aria-hidden="true"
                className="my-3 h-px w-8 bg-accent sm:my-4 sm:w-10"
              />

              <p className="break-words text-[10px] font-medium uppercase tracking-widest text-white/80 sm:text-xs">
                Etablerat{settings.region?.trim()
                  ? ` i ${settings.region.trim()}`
                  : ""}
              </p>
            </div>
          </div>

          {/* Company information */}
          <div className="min-w-0">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Om {settings.companyName}
            </p>

            <h2
              id="about-heading"
              className="font-display text-3xl leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              Fastighetsägare med lokal förankring.
            </h2>

            <p className="mt-5 whitespace-pre-line break-words text-base leading-relaxed text-muted sm:text-lg">
              {settings.description}
            </p>

            {settings.development?.trim() && (
              <p className="mt-4 whitespace-pre-line break-words text-base leading-relaxed text-muted">
                {settings.development}
              </p>
            )}

            <div className="mt-7">
              <Link
                href="/om-oss"
                className={buttonStyles({
                  size: "lg",
                })}
              >
                Lär känna oss

                <ArrowRight
                  size={18}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* Project contact */}
            {contact && (
              <div className="mt-8 border-t border-border pt-6">
                <p className="mb-4 text-sm font-medium text-muted">
                  Kontakt för projekt
                </p>

                <ContactCard {...contact} />
              </div>
            )}
          </div>

        </div>
      </Container>
    </section>
  );
}