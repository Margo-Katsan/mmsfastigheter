import Link from "next/link";

import {
  Plus,
  Building2,
  CircleCheck,
  FileText,
  Archive,
} from "lucide-react";

import {
  getAdminProperties,
} from "@/lib/admin/properties";

import { requireUser } from "@/lib/auth/session";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  AdminStatCard,
} from "@/components/admin/ui/AdminStatCard";

import { PropertyFilters } from "./PropertyFilters";
import { PropertyTable } from "./PropertyTable";

import { buttonStyles } from "@/components/ui/Button";

type SearchParams = Record<
  string,
  string | string[] | undefined
>;

function getString(value: string | string[] | undefined) {
  return typeof value === "string" ? value : "";
}

export async function PropertyList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const user = await requireUser();

  const params = await searchParams;

  const filters = {
    search: getString(params.search).trim().slice(0, 100),
    publication: getString(params.publication),
    status: getString(params.status),
  };

  const {
    properties,
    statistics,
  } = await getAdminProperties(filters);

  return (
    <div className="space-y-8">
      <AdminPageHeading
        eyebrow="Administration / Fastigheter"
        title="Fastigheter"
        description="Hantera, publicera och uppdatera era fastigheter."
        action={
          <Link
            href="/admin/fastigheter/ny"
            className={buttonStyles({
              size: "lg",
            })}
          >
            <Plus size={19} />
            Ny fastighet
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Totalt"
          value={statistics.total}
          icon={Building2}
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

      <PropertyFilters
        key={JSON.stringify(filters)}
        filters={filters}
      />

      <PropertyTable
        properties={properties}
        canDelete={user.role === "ADMIN"}
      />

      <p className="text-sm text-muted">
        Visar {properties.length} av{" "}
        {statistics.total} fastigheter
      </p>
    </div>
  );
}