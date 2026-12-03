import Link from "next/link";

import {
  Plus,
  Search,
  HardHat,
  Pencil,
  MapPin,
  CircleCheck,
  FileText,
  Archive,
  Building2,
  Star,
} from "lucide-react";

import { getAdminProjects } from "@/lib/admin/projects";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  AdminStatCard,
} from "@/components/admin/ui/AdminStatCard";

import {
  PropertyPublicationBadge,
} from "@/components/admin/properties/PropertyPublicationBadge";

import {
  publicationStatusOptions,
} from "@/data/admin-property-options";

import { PropertyImage } from "@/components/ui/PropertyImage";

import {
  Button,
  buttonStyles,
} from "@/components/ui/Button";

import {
  DeleteProjectButton,
} from "./DeleteProjectButton";

type SearchParams = Record<
  string,
  string | string[] | undefined
>;

function getString(
  value: string | string[] | undefined
) {
  return typeof value === "string" ? value : "";
}

const fieldClassName =
  "h-11 w-full rounded-button border border-border bg-surface px-4 text-sm text-foreground";

export async function ProjectList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const filters = {
    search: getString(params.search)
      .trim()
      .slice(0, 100),

    publication: getString(params.publication),
  };

  const {
    projects,
    statistics,
    canDelete,
  } = await getAdminProjects(filters);

  return (
    <div className="space-y-8">
      <AdminPageHeading
        eyebrow="Administration / Projekt"
        title="Projekt"
        description="Hantera företagets utvecklingsprojekt och framtida bostäder."
        action={
          <Link
            href="/admin/projekt/ny"
            className={buttonStyles({
              size: "lg",
            })}
          >
            <Plus size={19} />
            Nytt projekt
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Totalt"
          value={statistics.total}
          icon={HardHat}
        />

        <AdminStatCard
          label="Publicerade"
          value={statistics.published}
          icon={CircleCheck}
        />

        <AdminStatCard
          label="Utkast"
          value={statistics.drafts}
          icon={FileText}
        />

        <AdminStatCard
          label="Arkiverade"
          value={statistics.archived}
          icon={Archive}
        />
      </div>

      <form
        action="/admin/projekt"
        method="GET"
        key={JSON.stringify(filters)}
        className="rounded-card border border-border bg-surface p-5"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.5fr)_1fr_auto]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3.5 text-muted"
              aria-hidden="true"
            />

            <input
              type="search"
              name="search"
              aria-label="Sök projekt"
              placeholder="Sök projektnamn eller ort..."
              defaultValue={filters.search}
              maxLength={100}
              className={`${fieldClassName} pl-10`}
            />
          </div>

          <select
            name="publication"
            aria-label="Publiceringsstatus"
            defaultValue={filters.publication}
            className={fieldClassName}
          >
            <option value="">
              Alla publiceringsstatusar
            </option>

            {publicationStatusOptions.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>

          <Button type="submit">
            Sök
          </Button>
        </div>

        {(filters.search || filters.publication) && (
          <Link
            href="/admin/projekt"
            className="mt-4 inline-block text-sm text-primary hover:underline"
          >
            Rensa filter
          </Link>
        )}
      </form>

      {projects.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-12 text-center">
          <HardHat
            size={44}
            strokeWidth={1.3}
            className="mx-auto text-muted"
          />

          <h2 className="mt-5 font-display text-2xl">
            Inga projekt hittades
          </h2>

          <p className="mt-3 text-sm text-muted">
            Prova att ändra dina sökfilter
            eller skapa ett nytt projekt.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card"
            >
              <div className="relative aspect-video overflow-hidden border-b border-border bg-background">
                <PropertyImage
                  src={project.image}
                  alt={`${project.title} – ${project.location}`}
                  sizes="(max-width: 1280px) 100vw, 600px"
                  contain
                />

                <div className="absolute left-4 top-4">
                  <PropertyPublicationBadge
                    status={project.publicationStatus}
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <MapPin size={15} />
                  {project.location}
                </div>

                <Link
                  href={`/admin/projekt/${project.id}`}
                  className="mt-3 font-display text-2xl text-foreground hover:text-primary hover:underline"
                >
                  {project.title}
                </Link>

                {project.apartments !== null && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-primary">
                    <Building2 size={17} />

                    {project.apartmentsApproximate
                      ? "Cirka "
                      : ""}

                    {project.apartments.toLocaleString("sv-SE")}
                    {" lägenheter"}
                  </div>
                )}

                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">
                  {project.description}
                </p>

                {project.featured && (
                  <div className="mt-4 flex items-center gap-2 text-xs text-primary">
                    <Star
                      size={14}
                      fill="currentColor"
                    />

                    Utvalt projekt
                  </div>
                )}

                <div className="mt-auto pt-6">
                  <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
                    <Link
                      href={`/admin/projekt/${project.id}`}
                      className={buttonStyles({
                        variant: "outline",
                      })}
                    >
                      <Pencil size={16} />
                      Redigera
                    </Link>

                    {canDelete && (
                      <DeleteProjectButton
                        id={project.id}
                        title={project.title}
                      />
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="text-sm text-muted">
        Visar {projects.length} av{" "}
        {statistics.total} projekt
      </p>
    </div>
  );
}