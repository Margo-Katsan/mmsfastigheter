import Image from "next/image";
import Link from "next/link";

import {
  Phone,
  Mail,
  Wrench,
  ArrowUpRight,
  UserRound,
} from "lucide-react";

import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonStyles } from "@/components/ui/Button";

import {
  getPublicTeam,
} from "@/lib/public/team";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

export async function CompanyTeam() {
  const [team, settings] = await Promise.all([
    getPublicTeam(),
    getPublicSiteSettings(),
  ]);

  const maintenanceEmail =
    settings?.maintenanceEmail?.trim() || null;

  return (
    <section
      id="team"
      aria-label="Våra kontakter"
      className="bg-background py-12 sm:py-16 lg:py-20"
    >
      <Container>
        {/* Team introduction */}
        <SectionHeading
          eyebrow="Personlig kontakt"
          title="Människorna bakom MMS"
          description="Kontakta oss gärna om du har frågor om våra fastigheter eller projekt."
        />

        {/* Employees */}
        {team.length > 0 && (
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:mt-12 lg:gap-12">
            {team.map((member) => {
              const hasPhone = Boolean(
                member.phone && member.phoneHref
              );

              return (
                <article
                  key={member.id}
                  className="min-w-0 border-t border-accent/60 pt-8"
                >
                  <div className="flex items-start gap-5 sm:gap-6">

                    {/* Employee portrait */}
                    <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 sm:size-24">
                      {member.imageUrl ? (
                        <Image
                          src={member.imageUrl}
                          alt={member.name}
                          fill
                          quality={95}
                          sizes="(max-width: 639px) 80px, 96px"
                          className="object-cover"
                        />
                      ) : (
                        <UserRound
                          size={36}
                          strokeWidth={1.25}
                          className="text-primary"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    {/* Employee information */}
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words font-display text-2xl leading-tight text-foreground sm:text-3xl">
                        {member.name}
                      </h3>

                      <p className="mt-2 break-words text-sm text-muted sm:text-base">
                        {member.role}
                      </p>

                      <div className="mt-4 space-y-3">
                        {hasPhone && (
                          <a
                            href={`tel:${member.phoneHref}`}
                            className="flex items-center gap-2.5 text-sm font-medium text-primary transition-colors hover:text-accent-dark hover:underline"
                          >
                            <Phone
                              size={16}
                              strokeWidth={1.5}
                              className="shrink-0"
                              aria-hidden="true"
                            />

                            <span className="min-w-0 break-words">
                              {member.phone}
                            </span>
                          </a>
                        )}

                        {member.email && (
                          <a
                            href={`mailto:${member.email}`}
                            className="flex items-start gap-2.5 text-sm font-medium text-primary transition-colors hover:text-accent-dark hover:underline"
                          >
                            <Mail
                              size={16}
                              strokeWidth={1.5}
                              className="mt-0.5 shrink-0"
                              aria-hidden="true"
                            />

                            <span className="min-w-0 break-all">
                              {member.email}
                            </span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {member.description?.trim() && (
                    <p className="mt-6 max-w-lg whitespace-pre-line break-words text-sm leading-relaxed text-muted sm:text-base">
                      {member.description}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Tenant services */}
        <aside
          aria-labelledby="tenant-services-heading"
          className="mt-12 rounded-card border border-primary/10 bg-primary/5 p-6 sm:p-8 lg:mt-16 lg:p-10"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">

            <div className="flex min-w-0 items-start gap-4 sm:gap-6">

              {/* Service icon */}
              <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 sm:size-16">
                <Wrench
                  size={28}
                  strokeWidth={1.4}
                  className="text-primary"
                  aria-hidden="true"
                />
              </div>

              {/* Service information */}
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                  För våra hyresgäster
                </p>

                <h3
                  id="tenant-services-heading"
                  className="mt-3 font-display text-2xl leading-tight text-foreground sm:text-3xl"
                >
                  Behöver du göra en felanmälan?
                </h3>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                  Har du upptäckt ett fel i din bostad
                  eller lokal? Skicka en felanmälan
                  till oss.
                </p>

                {maintenanceEmail && (
                  <a
                    href={`mailto:${maintenanceEmail}`}
                    className="mt-4 flex items-start gap-2.5 text-sm font-medium text-primary hover:underline"
                  >
                    <Mail
                      size={16}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0"
                      aria-hidden="true"
                    />

                    <span className="min-w-0 break-all">
                      {maintenanceEmail}
                    </span>
                  </a>
                )}
              </div>
            </div>

            {/* Service action */}
            <div className="shrink-0">
              <Link
                href="/felanmalan"
                className={buttonStyles({
                  size: "lg",
                  className: "w-full sm:w-auto",
                })}
              >
                Gör en felanmälan

                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </aside>
      </Container>
    </section>
  );
}