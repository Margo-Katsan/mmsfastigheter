import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { CustomSelect } from "@/components/ui/CustomSelect";

import {
  publicationStatusOptions,
  propertyStatusOptions,
} from "@/data/admin-property-options";

import type {
  AdminPropertyFilters,
} from "@/types/admin-property";

const fieldClassName =
  "h-11 w-full rounded-button border border-border bg-surface px-4 text-sm text-foreground";

export function PropertyFilters({
  filters,
}: {
  filters: AdminPropertyFilters;
}) {
  return (
    <form
      action="/admin/fastigheter"
      method="GET"
      key={JSON.stringify(filters)}
      className="rounded-card border border-border bg-surface p-5"
    >
      <div className="mb-4 flex items-center gap-2 text-sm font-medium text-foreground">
        <SlidersHorizontal
          size={17}
          aria-hidden="true"
        />
        Sök och filtrera
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
        {/* Search */}
        <div className="relative min-w-0">
          <Search
            size={18}
            className="absolute left-3 top-3.5 text-muted"
            aria-hidden="true"
          />

          <input
            type="search"
            name="search"
            aria-label="Sök fastigheter"
            placeholder="Sök namn eller ort..."
            defaultValue={filters.search}
            maxLength={100}
            className={`${fieldClassName} pl-10`}
          />
        </div>

        {/* Publication status */}
        <CustomSelect
          name="publication"
          aria-label="Publiceringsstatus"
          defaultValue={filters.publication}
          options={[
            {
              value: "",
              label: "Alla publiceringsstatusar",
            },
            ...publicationStatusOptions,
          ]}
          className="h-11 bg-surface"
        />

        {/* Property status */}
        <CustomSelect
          name="status"
          aria-label="Fastighetsstatus"
          defaultValue={filters.status}
          options={[
            {
              value: "",
              label: "Alla fastighetsstatusar",
            },
            ...propertyStatusOptions,
          ]}
          className="h-11 bg-surface"
        />

        <Button type="submit">
          Sök
        </Button>
      </div>

      {(filters.search ||
        filters.publication ||
        filters.status) && (
        <Link
          href="/admin/fastigheter"
          className="mt-4 inline-block text-sm text-primary hover:underline"
        >
          Rensa filter
        </Link>
      )}
    </form>
  );
}