import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Maximize,
  Building2,
  Phone,
  Mail,
} from "lucide-react";

import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ContactCard } from "@/components/ui/ContactCard";
import { buttonStyles } from "@/components/ui/Button";

import { formatArea } from "@/lib/formatters";
import { getPropertyTypeLabel } from "@/lib/property-utils";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

import {
  getPublicProjectContact,
} from "@/lib/public/project-contact";

import type { Property } from "@/types/property";

type PropertyDetailsProps = {
  property: Property;
};

export async function PropertyDetails({
  property,
}: PropertyDetailsProps) {
  const [settings, contact] = await Promise.all([
    getPublicSiteSettings(),
    getPublicProjectContact(),
  ]);

  const region = settings?.region?.trim() || null;

  const companyName =
    settings?.companyName ?? "MMS Fastigheter";

  const hasPhone = Boolean(
    contact?.phone?.trim() &&
    contact?.phoneHref?.trim()
  );

  const hasEmail = Boolean(
    contact?.email?.trim()
  );

  const contactHref = `/kontakt?objekt=${encodeURIComponent(
    property.id
  )}`;

  const imageAlt =
    property.imageAlt?.trim() ||
    `${property.title} i ${property.location}`;

  const area =
    property.area !== undefined
      ? formatArea(property.area)
      : "Ej angivet";

  const propertyType =
    getPropertyTypeLabel(property.type);

  const details = [
    {
      label: "Ort",
      value: property.location,
    },
    {
      label: "Region",
      value: region ?? "Ej angivet",
    },
    {
      label: "Fastighetstyp",
      value: propertyType,
    },
    {
      label: "Yta",
      value: area,
    },
    {
      label: "Status",
      value: property.status,
    },
  ];

  return (
    <section className="bg-background pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-16">
      <Container>

        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            {
              label: "Fastigheter",
              href: "/fastigheter",
            },
            {
              label: `${property.title} – ${property.location}`,
            },
          ]}
        />

        {/* Main property section */}
        <div className="mt-6 grid items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 xl:gap-16">

          {/* Property image */}
          <div className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-border bg-surface">
              <PropertyImage
                src={property.image}
                alt={imageAlt}
                sizes="(max-width: 1023px) 100vw, 680px"
                contain
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="text-xs text-muted sm:text-sm">
                {property.title}, {property.location}
              </p>

              {property.image && (
                <span className="text-xs text-muted">
                  {companyName}
                </span>
              )}
            </div>
          </div>

          {/* Property information */}
          <div className="min-w-0">
            <Badge className="mb-5 px-4 py-2">
              {property.status}
            </Badge>

            <h1 className="break-words font-display text-3xl leading-[1.15] tracking-tight text-foreground sm:text-4xl xl:text-5xl">
              {property.title}
            </h1>

            <div className="mt-4 flex items-center gap-2 text-base text-muted">
              <MapPin
                size={19}
                strokeWidth={1.5}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />

              <span className="min-w-0 break-words">
                {property.location}
                {region ? `, ${region}` : ""}
              </span>
            </div>

            {/* Key facts */}
            <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-6 sm:gap-6">
              <div className="min-w-0">
                <Maximize
                  size={25}
                  strokeWidth={1.5}
                  className="mb-3 text-accent"
                  aria-hidden="true"
                />

                <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                  Yta
                </dt>

                <dd className="mt-2 break-words font-display text-2xl text-primary sm:text-3xl">
                  {area}
                </dd>
              </div>

              <div className="min-w-0 border-l border-border pl-4 sm:pl-6">
                <Building2
                  size={25}
                  strokeWidth={1.5}
                  className="mb-3 text-accent"
                  aria-hidden="true"
                />

                <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                  Fastighetstyp
                </dt>

                <dd className="mt-2 break-words text-sm font-semibold leading-relaxed text-foreground sm:text-base">
                  {propertyType}
                </dd>
              </div>
            </dl>

            {/* Contact person */}
            {contact && (
              <div className="mt-6">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  Din kontakt
                </p>

                <ContactCard {...contact} />
              </div>
            )}

            {/* Contact actions */}
            <div
              className={`mt-6 grid gap-3 ${
                hasPhone || hasEmail
                  ? "sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
                  : ""
              }`}
            >
              <Link
                href={contactHref}
                className={buttonStyles({
                  size: "lg",
                  className: "w-full",
                })}
              >
                {property.ctaLabel?.trim() ||
                  "Skicka förfrågan"}

                <ArrowRight
                  size={17}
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
                    className: "w-full",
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
                    className: "w-full",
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

        {/* Property description */}
        <div className="mt-10 grid items-start gap-8 border-t border-border pt-8 sm:mt-12 sm:pt-10 lg:mt-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 xl:gap-16">

          {/* About the property */}
          <div className="min-w-0">
            <h2 className="font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
              Om fastigheten
            </h2>

            <p className="mt-5 whitespace-pre-line break-words text-base leading-relaxed text-muted sm:text-lg">
              {property.description}
            </p>

            {property.contactText && (
              <p className="mt-4 whitespace-pre-line break-words text-base leading-relaxed text-muted">
                {property.contactText}
              </p>
            )}

            <Link
              href="/fastigheter"
              className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-accent-dark hover:underline"
            >
              <ArrowLeft
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
                className="shrink-0 transition-transform motion-safe:group-hover:-translate-x-1"
              />

              Tillbaka till alla fastigheter
            </Link>
          </div>

          {/* Detailed information */}
          <div className="min-w-0">
            <h2 className="font-display text-2xl leading-tight tracking-tight text-foreground sm:text-3xl">
              Fastighetsinformation
            </h2>

            <dl className="mt-5 divide-y divide-border border-y border-border">
              {details.map(({ label, value }) => (
                <div
                  key={label}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-4 py-3.5"
                >
                  <dt className="break-words text-sm text-muted">
                    {label}
                  </dt>

                  <dd className="break-words text-right text-sm font-medium text-foreground">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

        </div>
      </Container>
    </section>
  );
}