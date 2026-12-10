import Link from "next/link";

import {
  ArrowRight,
  Phone,
  Mail,
} from "lucide-react";

import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/Button";

import {
  getPublicProjectContact,
} from "@/lib/public/project-contact";

export async function ContactCTA() {
  const contact = await getPublicProjectContact();

  const hasPhone = Boolean(
    contact?.phone?.trim() &&
    contact?.phoneHref?.trim()
  );

  const hasEmail = Boolean(
    contact?.email?.trim()
  );

  return (
    <section
      aria-labelledby="contact-cta-heading"
      className="bg-background pb-10 sm:pb-12 lg:pb-16"
    >
      <Container>
        <div className="rounded-card bg-primary px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">

          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">

            {/* Content */}
            <div className="min-w-0 max-w-2xl">
              <div
                aria-hidden="true"
                className="mb-5 h-px w-10 bg-accent"
              />

              <h2
                id="contact-cta-heading"
                className="font-display text-3xl leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
              >
                Har du frågor om våra fastigheter?
              </h2>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
                Hör gärna av dig om du är intresserad
                av en ledig lokal, en fastighet till salu
                eller något av våra projekt.
              </p>
            </div>

            {/* Contact actions */}
            <div className="flex flex-wrap gap-3 lg:min-w-48 lg:flex-col">
              <Link
                href="/kontakt"
                className={buttonStyles({
                  size: "lg",
                  className:
                    "justify-center bg-white text-primary hover:bg-white/90",
                })}
              >
                Kontakta oss

                <ArrowRight
                  size={18}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>

              {hasPhone ? (
                <a
                  href={`tel:${contact?.phoneHref}`}
                  className={buttonStyles({
                    variant: "outline",
                    size: "lg",
                    className:
                      "justify-center border-white/40 text-white hover:bg-white/10",
                  })}
                >
                  <Phone
                    size={17}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />

                  Ring oss
                </a>
              ) : hasEmail ? (
                <a
                  href={`mailto:${contact?.email}`}
                  className={buttonStyles({
                    variant: "outline",
                    size: "lg",
                    className:
                      "justify-center border-white/40 text-white hover:bg-white/10",
                  })}
                >
                  <Mail
                    size={17}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />

                  Mejla oss
                </a>
              ) : null}
            </div>

          </div>
        </div>
      </Container>
    </section>
  );
}