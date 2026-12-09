import Link from "next/link";

import {
  ArrowRight,
  Wrench,
  Mail,
  MapPin,
  Phone,
  Building2,
  Globe,
} from "lucide-react";

import { ContactCard } from "@/components/ui/ContactCard";
import { buttonStyles } from "@/components/ui/Button";

import {
  getPublicTeam,
} from "@/lib/public/team";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

export async function ContactInformation() {
  const [team, settings] = await Promise.all([
    getPublicTeam(),
    getPublicSiteSettings(),
  ]);

  const projectContactId =
    settings?.projectContactId;

  const orderedTeam = [...team].sort(
    (a, b) =>
      Number(b.id === projectContactId) -
      Number(a.id === projectContactId)
  );

  const maintenanceEmail =
    settings?.maintenanceEmail?.trim() || null;

  const address = settings?.address?.trim();

  const postalAddress = [
    settings?.postalCode,
    settings?.city,
  ]
    .filter(Boolean)
    .join(" ");

  const hasPhone = Boolean(
    settings?.phone?.trim() &&
    settings?.phoneHref?.trim()
  );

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
      if (!link.href) return false;

      try {
        return new URL(link.href).protocol === "https:";
      } catch {
        return false;
      }
    }
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-foreground">
          Våra kontakter
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          Du är varmt välkommen att kontakta oss.
        </p>
      </div>

      {/* Employees */}
      {orderedTeam.map((member) => (
        <article
          key={member.id}
          className="rounded-card border border-border bg-surface p-6 shadow-card"
        >
          <ContactCard
            name={member.name}
            role={member.role}
            phone={member.phone}
            phoneHref={member.phoneHref}
            email={member.email}
            image={member.imageUrl}
          />

          {member.description?.trim() && (
            <p className="mt-5 whitespace-pre-line break-words border-t border-border pt-5 text-sm leading-relaxed text-muted">
              {member.description}
            </p>
          )}
        </article>
      ))}

      {/* Company contact information */}
      {settings && (
        <article className="rounded-card border border-border bg-surface p-6 shadow-card">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Building2
                size={24}
                strokeWidth={1.5}
                className="text-primary"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h3 className="break-words font-display text-2xl text-foreground">
                {settings.companyName}
              </h3>

              <p className="mt-1 text-sm text-muted">
                Företagets kontaktuppgifter
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">

            {hasPhone && (
              <a
                href={`tel:${settings.phoneHref}`}
                className="flex items-center gap-3 text-sm font-medium text-primary hover:underline"
              >
                <Phone
                  size={18}
                  strokeWidth={1.5}
                  className="shrink-0"
                  aria-hidden="true"
                />

                {settings.phone}
              </a>
            )}

            {settings.email?.trim() && (
              <a
                href={`mailto:${settings.email}`}
                className="flex items-start gap-3 text-sm font-medium text-primary hover:underline"
              >
                <Mail
                  size={18}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />

                <span className="min-w-0 break-all">
                  {settings.email}
                </span>
              </a>
            )}

            {(address || postalAddress) && (
              <div className="flex items-start gap-3 text-sm leading-relaxed text-muted">
                <MapPin
                  size={18}
                  strokeWidth={1.5}
                  className="mt-0.5 shrink-0 text-primary"
                  aria-hidden="true"
                />

                <address className="not-italic">
                  {address && (
                    <p>{address}</p>
                  )}

                  {postalAddress && (
                    <p>{postalAddress}</p>
                  )}
                </address>
              </div>
            )}

            {settings.organisationNumber?.trim() && (
              <dl className="border-t border-border pt-4">
                <dt className="text-xs text-muted">
                  Organisationsnummer
                </dt>

                <dd className="mt-1 text-sm font-medium text-foreground">
                  {settings.organisationNumber}
                </dd>
              </dl>
            )}

            {socialLinks.length > 0 && (
              <div className="border-t border-border pt-4">
                <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted">
                  Följ oss
                </p>

                <div className="flex flex-wrap gap-2">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-button border border-border px-3 py-2 text-xs font-medium text-primary transition-colors hover:border-primary"
                    >
                      <Globe
                        size={14}
                        aria-hidden="true"
                      />

                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      )}

      {/* Maintenance */}
      <article className="relative overflow-hidden rounded-card bg-primary p-6 text-white sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-full bg-white/10">
          <Wrench
            size={25}
            strokeWidth={1.5}
            className="text-accent"
            aria-hidden="true"
          />
        </div>

        <h3 className="mt-5 font-display text-2xl text-white">
          Är du hyresgäst?
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-white/75">
          Har du upptäckt ett fel i din bostad
          eller lokal? Använd vårt formulär
          för felanmälan.
        </p>

        <Link
          href="/felanmalan"
          className={buttonStyles({
            className:
              "mt-6 w-full bg-white text-primary hover:bg-white/90",
          })}
        >
          Gör en felanmälan

          <ArrowRight
            size={17}
            aria-hidden="true"
          />
        </Link>

        {maintenanceEmail && (
          <a
            href={`mailto:${maintenanceEmail}`}
            className="mt-5 flex items-center gap-2 text-xs text-white/75 hover:text-white"
          >
            <Mail
              size={15}
              className="shrink-0"
              aria-hidden="true"
            />

            <span className="min-w-0 break-all">
              {maintenanceEmail}
            </span>
          </a>
        )}
      </article>

      {/* Region */}
      {settings?.region?.trim() && (
        <div className="flex items-center gap-3 px-2 text-sm text-muted">
          <MapPin
            size={19}
            strokeWidth={1.5}
            className="shrink-0 text-accent"
            aria-hidden="true"
          />

          {settings.region}, Sverige
        </div>
      )}
    </div>
  );
}