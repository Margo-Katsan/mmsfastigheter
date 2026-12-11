import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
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

import { getPropertyTypeLabel } from "@/lib/property-utils";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

import {
  getPublicProjectContact,
} from "@/lib/public/project-contact";

import type { Property } from "@/types/property";

type ProjectDetailsProps = {
  project: Property;
};

export async function ProjectDetails({
  project,
}: ProjectDetailsProps) {
  const [settings, contact] = await Promise.all([
    getPublicSiteSettings(),
    getPublicProjectContact(),
  ]);

  const region =
    settings?.region?.trim() || null;

  const hasPhone = Boolean(
    contact?.phone?.trim() &&
    contact?.phoneHref?.trim()
  );

  const hasEmail = Boolean(
    contact?.email?.trim()
  );

  const contactHref = `/kontakt?objekt=${encodeURIComponent(
    project.id
  )}`;

  const apartmentCount =
    project.apartments !== undefined
      ? `${
          project.apartmentsApproximate
            ? "Ca "
            : ""
        }${new Intl.NumberFormat("sv-SE").format(
          project.apartments
        )}`
      : "Ej angivet";

  const propertyType =
    getPropertyTypeLabel(project.type);

  const imageAlt =
    project.imageAlt?.trim() ||
    `Planillustration för ${project.title} i ${project.location}`;

  const details = [
    {
      label: "Ort",
      value: project.location,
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
      label: "Planerade lägenheter",
      value: apartmentCount,
    },
    {
      label: "Status",
      value: "Pågående projekt",
    },
  ];

  return (
    <section className="bg-background pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-16">
      <Container>

        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            {
              label: "Projekt",
              href: "/projekt",
            },
            {
              label: `${project.title} – ${project.location}`,
            },
          ]}
        />

        {/* Main project section */}
        <div className="mt-6 grid items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 xl:gap-16">

          {/* Project illustration */}
          <div className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-border bg-surface">
              <PropertyImage
                src={project.image}
                alt={imageAlt}
                sizes="(max-width: 1023px) 100vw, 680px"
                contain
              />
            </div>

            {project.image && (
              <p className="mt-3 break-words text-xs leading-relaxed text-muted sm:text-sm">
                Planillustration – {project.title},{" "}
                {project.location}.
              </p>
            )}
          </div>

          {/* Project information */}
          <div className="min-w-0">
            <Badge
              variant="outline"
              className="mb-5 px-4 py-2"
            >
              Pågående projekt
            </Badge>

            <h1 className="break-words font-display text-3xl leading-[1.15] tracking-tight text-foreground sm:text-4xl xl:text-5xl">
              {project.title}
            </h1>

            <div className="mt-4 flex items-center gap-2 text-base text-muted">
              <MapPin
                size={19}
                strokeWidth={1.5}
                className="shrink-0 text-primary"
                aria-hidden="true"
              />

              <span className="min-w-0 break-words">
                {project.location}
                {region ? `, ${region}` : ""}
              </span>
            </div>

            {/* Key facts */}
            <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-6 sm:gap-6">

              <div className="min-w-0">
                <Building2
                  size={25}
                  strokeWidth={1.5}
                  className="mb-3 text-accent"
                  aria-hidden="true"
                />

                <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                  Planerade lägenheter
                </dt>

                <dd className="mt-2 break-words font-display text-2xl text-primary sm:text-3xl">
                  {apartmentCount}
                </dd>
              </div>

              <div className="min-w-0 border-l border-border pl-4 sm:pl-6">
                <MapPin
                  size={25}
                  strokeWidth={1.5}
                  className="mb-3 text-accent"
                  aria-hidden="true"
                />

                <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                  Område
                </dt>

                <dd className="mt-2 break-words font-display text-2xl text-primary sm:text-3xl">
                  {project.location}
                </dd>
              </div>

            </dl>

            {/* Project contact */}
            {contact && (
              <div className="mt-6">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  Din kontakt för projekt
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
                {project.ctaLabel?.trim() ||
                  "Kontakta oss"}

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

        {/* Project description */}
        <div className="mt-10 grid items-start gap-8 border-t border-border pt-8 sm:mt-12 sm:pt-10 lg:mt-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 xl:gap-16">

          {/* About the project */}
          <div className="min-w-0">
            <h2 className="font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
              Om projektet
            </h2>

            <p className="mt-5 whitespace-pre-line break-words text-base leading-relaxed text-muted sm:text-lg">
              {project.description}
            </p>

            {project.contactText && (
              <p className="mt-4 whitespace-pre-line break-words text-base leading-relaxed text-muted">
                {project.contactText}
              </p>
            )}

            <Link
              href="/projekt"
              className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-accent-dark hover:underline"
            >
              <ArrowLeft
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
                className="shrink-0 transition-transform motion-safe:group-hover:-translate-x-1"
              />

              Tillbaka till alla projekt
            </Link>
          </div>

          {/* Detailed information */}
          <div className="min-w-0">
            <h2 className="font-display text-2xl leading-tight tracking-tight text-foreground sm:text-3xl">
              Projektinformation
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