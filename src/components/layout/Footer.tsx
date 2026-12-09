import Link from "next/link";

import {
  ArrowUpRight,
  MapPin,
  Phone,
  Mail,
  Wrench,
  Globe,
} from "lucide-react";

import { CurrentYear } from "@/components/ui/CurrentYear";
import { Logo } from "@/components/layout/Logo";
import { Container } from "@/components/ui/Container";
import { BackToTop } from "@/components/ui/BackToTop";

import { navigation } from "@/data/navigation";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

import {
  getPublicTeam,
} from "@/lib/public/team";

export async function Footer() {
  const [settings, team] = await Promise.all([
    getPublicSiteSettings(),
    getPublicTeam(),
  ]);

  const companyName =
    settings?.companyName ?? "MMS Fastigheter";

  const region =
    settings?.region?.trim() || null;

  const maintenanceEmail =
    settings?.maintenanceEmail?.trim() || null;

  const address =
    settings?.address?.trim() || null;

  const postalAddress = [
    settings?.postalCode,
    settings?.city,
  ]
    .filter(Boolean)
    .join(" ");

  const hasCompanyPhone = Boolean(
    settings?.phone?.trim() &&
    settings?.phoneHref?.trim()
  );

  const projectContactId =
    settings?.projectContactId;

  const contacts = [...team]
    .filter(
      (member) =>
        Boolean(
          member.phone?.trim() &&
          member.phoneHref?.trim()
        ) ||
        Boolean(member.email?.trim())
    )
    .sort(
      (a, b) =>
        Number(b.id === projectContactId) -
        Number(a.id === projectContactId)
    )
    .slice(0, 3);

  const socialLinks = [
    {
      label: "Facebook",
      href: settings?.facebookUrl,
    },
    {
      label: "Instagram",
      href: settings?.instagramUrl,
    },
    {
      label: "LinkedIn",
      href: settings?.linkedinUrl,
    },
  ].filter(
    (link): link is {
      label: string;
      href: string;
    } => {
      if (!link.href) {
        return false;
      }

      try {
        return new URL(link.href).protocol === "https:";
      } catch {
        return false;
      }
    }
  );

  return (
    <footer className="bg-primary-dark text-white">
      <Container>

        {/* Main footer */}
        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.75fr_1fr_1.15fr] lg:gap-10 lg:py-16">

          {/* Company information */}
          <div className="min-w-0">
            <Logo className="text-white" />

            <p className="mt-6 font-display text-xl leading-relaxed text-white">
              Fastigheter med värde idag och i morgon.
            </p>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
              Vi äger, förvaltar och utvecklar fastigheter
              {region ? ` i ${region}` : ""}
              {settings?.established
                ? ` sedan ${settings.established}`
                : ""}
              .
            </p>

            {region && (
              <div className="mt-6 flex items-center gap-2 text-sm text-white/65">
                <MapPin
                  size={17}
                  strokeWidth={1.5}
                  className="shrink-0 text-accent"
                  aria-hidden="true"
                />

                <span>
                  {region}, Sverige
                </span>
              </div>
            )}

            {(address || postalAddress) && (
              <address className="mt-4 text-sm leading-relaxed text-white/65 not-italic">
                {address && (
                  <p>{address}</p>
                )}

                {postalAddress && (
                  <p>{postalAddress}</p>
                )}
              </address>
            )}

            {settings?.organisationNumber && (
              <p className="mt-4 break-words text-xs text-white/60">
                Org.nr:{" "}
                {settings.organisationNumber}
              </p>
            )}

            {/* Social networks */}
            {socialLinks.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-button border border-white/15 px-3 py-2 text-xs text-white/75 transition-colors hover:border-white/40 hover:text-white focus-visible:outline-white"
                  >
                    <Globe
                      size={14}
                      className="shrink-0 text-accent"
                      aria-hidden="true"
                    />

                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div>
            <h2 className="font-sans text-sm font-semibold text-white">
              Genvägar
            </h2>

            <div className="mt-3 h-0.5 w-8 bg-accent" />

            <nav
              aria-label="Sidfotsnavigation"
              className="mt-6"
            >
              <ul className="space-y-3">
                {navigation.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex text-sm text-white/65 transition-colors hover:text-white focus-visible:outline-white"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Contact information */}
          <div className="min-w-0">
            <h2 className="font-sans text-sm font-semibold text-white">
              Kontakta oss
            </h2>

            <div className="mt-3 h-0.5 w-8 bg-accent" />

            <div className="mt-6 space-y-6">

              {/* Employee contacts */}
              {contacts.map((contact) => (
                <div key={contact.id}>
                  <p className="break-words text-sm font-medium text-white">
                    {contact.name}
                  </p>

                  <p className="mt-1 break-words text-xs text-white/60">
                    {contact.role}
                  </p>

                  {contact.phone?.trim() &&
                    contact.phoneHref?.trim() && (
                      <a
                        href={`tel:${contact.phoneHref}`}
                        className="mt-3 flex items-center gap-2 text-sm text-white/75 transition-colors hover:text-white focus-visible:outline-white"
                      >
                        <Phone
                          size={15}
                          strokeWidth={1.5}
                          className="shrink-0 text-accent"
                          aria-hidden="true"
                        />

                        <span className="min-w-0 break-words">
                          {contact.phone}
                        </span>
                      </a>
                    )}

                  {contact.email?.trim() && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="mt-2 flex items-start gap-2 text-xs text-white/75 transition-colors hover:text-white focus-visible:outline-white"
                    >
                      <Mail
                        size={15}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-accent"
                        aria-hidden="true"
                      />

                      <span className="min-w-0 break-all">
                        {contact.email}
                      </span>
                    </a>
                  )}
                </div>
              ))}

              {/* General company contacts */}
              {(hasCompanyPhone ||
                settings?.email?.trim()) && (
                <div
                  className={
                    contacts.length > 0
                      ? "border-t border-white/10 pt-5"
                      : ""
                  }
                >
                  <p className="text-sm font-medium text-white">
                    Allmänna frågor
                  </p>

                  {hasCompanyPhone && (
                    <a
                      href={`tel:${settings?.phoneHref}`}
                      className="mt-3 flex items-center gap-2 text-sm text-white/75 transition-colors hover:text-white focus-visible:outline-white"
                    >
                      <Phone
                        size={15}
                        strokeWidth={1.5}
                        className="shrink-0 text-accent"
                        aria-hidden="true"
                      />

                      <span className="min-w-0 break-words">
                        {settings?.phone}
                      </span>
                    </a>
                  )}

                  {settings?.email?.trim() && (
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-3 flex items-start gap-2 text-xs text-white/75 transition-colors hover:text-white focus-visible:outline-white"
                    >
                      <Mail
                        size={15}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-accent"
                        aria-hidden="true"
                      />

                      <span className="min-w-0 break-all">
                        {settings.email}
                      </span>
                    </a>
                  )}
                </div>
              )}

              <Link
                href="/kontakt"
                className="inline-flex items-center gap-2 text-sm font-medium text-white/75 transition-colors hover:text-white focus-visible:outline-white"
              >
                Alla kontaktuppgifter

                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          {/* Tenant services */}
          <div className="min-w-0">
            <h2 className="font-sans text-sm font-semibold text-white">
              För hyresgäster
            </h2>

            <div className="mt-3 h-0.5 w-8 bg-accent" />

            <p className="mt-6 text-sm leading-relaxed text-white/65">
              Behöver du hjälp med din bostad eller lokal?
              Gör en felanmälan så hjälper vi dig vidare.
            </p>

            <Link
              href="/felanmalan"
              className="mt-5 inline-flex w-full items-center justify-between gap-3 rounded-button border border-white/25 px-4 py-3 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-white"
            >
              <span className="flex items-center gap-2">
                <Wrench
                  size={17}
                  strokeWidth={1.5}
                  className="shrink-0"
                  aria-hidden="true"
                />

                Gör en felanmälan
              </span>

              <ArrowUpRight
                size={16}
                strokeWidth={1.5}
                className="shrink-0"
                aria-hidden="true"
              />
            </Link>

            {maintenanceEmail && (
              <a
                href={`mailto:${maintenanceEmail}`}
                className="mt-5 flex min-w-0 items-start gap-2 text-xs leading-relaxed text-white/65 transition-colors hover:text-white focus-visible:outline-white"
              >
                <Mail
                  size={15}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-accent"
                  aria-hidden="true"
                />

                <span className="min-w-0 break-all">
                  {maintenanceEmail}
                </span>
              </a>
            )}
          </div>
        </div>

        {/* Bottom footer */}
        <div className="flex flex-col gap-5 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/60">
            © <CurrentYear /> {companyName}. Alla rättigheter
            förbehållna.
          </p>

          <div className="flex items-center justify-between gap-6">
            <Link
              href="/integritetspolicy"
              className="text-xs text-white/60 transition-colors hover:text-white focus-visible:outline-white"
            >
              Integritetspolicy
            </Link>

            <BackToTop />
          </div>
        </div>
      </Container>
    </footer>
  );
}