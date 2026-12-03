import Link from "next/link";

import {
  Plus,
  Search,
  Users,
  UserCheck,
  UserRoundMinus,
  Phone,
  Mail,
  Pencil,
} from "lucide-react";

import { getAdminTeam } from "@/lib/admin/team";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  AdminStatCard,
} from "@/components/admin/ui/AdminStatCard";

import {
  Button,
  buttonStyles,
} from "@/components/ui/Button";

import {
  teamStatusOptions,
} from "@/data/admin-team-options";

import { TeamAvatar } from "./TeamAvatar";

import {
  DeleteTeamMemberButton,
} from "./DeleteTeamMemberButton";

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

export async function TeamList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const filters = {
    search: getString(params.search)
      .trim()
      .slice(0, 100),

    status: getString(params.status),
  };

  const {
    members,
    statistics,
    canDelete,
  } = await getAdminTeam(filters);

  return (
    <div className="space-y-8">
      <AdminPageHeading
        eyebrow="Administration / Medarbetare"
        title="Medarbetare"
        description="Hantera företagets medarbetare, kontaktuppgifter och profilbilder."
        action={
          <Link
            href="/admin/medarbetare/ny"
            className={buttonStyles({
              size: "lg",
            })}
          >
            <Plus size={19} />
            Ny medarbetare
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminStatCard
          label="Totalt"
          value={statistics.total}
          icon={Users}
        />

        <AdminStatCard
          label="Aktiva"
          value={statistics.active}
          icon={UserCheck}
        />

        <AdminStatCard
          label="Dolda"
          value={statistics.inactive}
          icon={UserRoundMinus}
        />
      </div>

      <form
        action="/admin/medarbetare"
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
              aria-label="Sök medarbetare"
              placeholder="Sök namn eller befattning..."
              defaultValue={filters.search}
              maxLength={100}
              className={`${fieldClassName} pl-10`}
            />
          </div>

          <select
            name="status"
            aria-label="Medarbetarstatus"
            defaultValue={filters.status}
            className={fieldClassName}
          >
            {teamStatusOptions.map((option) => (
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

        {(filters.search || filters.status) && (
          <Link
            href="/admin/medarbetare"
            className="mt-4 inline-block text-sm text-primary hover:underline"
          >
            Rensa filter
          </Link>
        )}
      </form>

      {members.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-12 text-center">
          <Users
            size={44}
            strokeWidth={1.3}
            className="mx-auto text-muted"
          />

          <h2 className="mt-5 font-display text-2xl">
            Inga medarbetare hittades
          </h2>

          <p className="mt-3 text-sm text-muted">
            Ändra dina sökfilter eller
            lägg till en ny medarbetare.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {members.map((member) => (
            <article
              key={member.id}
              className="flex min-w-0 flex-col rounded-card border border-border bg-surface p-6 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">
                  Ordning: {member.sortOrder}
                </span>

                <span
                  className={
                    member.isActive
                      ? "rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700"
                      : "rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"
                  }
                >
                  {member.isActive ? "Aktiv" : "Dold"}
                </span>
              </div>

              <div className="mt-6 flex flex-col items-center text-center">
                <TeamAvatar
                  name={member.name}
                  src={member.imageUrl}
                />

                <h2 className="mt-5 font-display text-2xl text-foreground">
                  {member.name}
                </h2>

                <p className="mt-2 text-sm text-muted">
                  {member.role}
                </p>
              </div>

              <div className="mt-6 space-y-3 rounded-button bg-background p-4">
                {member.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone
                      size={16}
                      className="shrink-0 text-primary"
                    />

                    {member.phoneHref ? (
                      <a
                        href={`tel:${member.phoneHref}`}
                        className="text-foreground hover:underline"
                      >
                        {member.phone}
                      </a>
                    ) : (
                      <span>{member.phone}</span>
                    )}
                  </div>
                )}

                {member.email && (
                  <a
                    href={`mailto:${member.email}`}
                    className="flex items-center gap-3 text-sm text-foreground hover:underline"
                  >
                    <Mail
                      size={16}
                      className="shrink-0 text-primary"
                    />

                    <span className="break-all">
                      {member.email}
                    </span>
                  </a>
                )}

                {!member.phone && !member.email && (
                  <p className="text-sm text-muted">
                    Inga kontaktuppgifter
                  </p>
                )}
              </div>

              {member.description && (
                <p className="mt-5 line-clamp-3 text-sm leading-relaxed text-muted">
                  {member.description}
                </p>
              )}

              <div className="mt-auto pt-6">
                <div className="flex items-center gap-3 border-t border-border pt-5">
                  <Link
                    href={`/admin/medarbetare/${member.id}`}
                    className={buttonStyles({
                      variant: "outline",
                      className: "flex-1",
                    })}
                  >
                    <Pencil size={16} />
                    Redigera
                  </Link>

                  {canDelete && (
                    <DeleteTeamMemberButton
                      id={member.id}
                      name={member.name}
                    />
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="text-sm text-muted">
        Visar {members.length} av{" "}
        {statistics.total} medarbetare
      </p>
    </div>
  );
}