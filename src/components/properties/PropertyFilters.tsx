import Link from "next/link";

import {
  MapPin,
  Building2,
  Maximize,
  ListFilter,
  Search,
  RotateCcw,
  ArrowDownUp,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { CustomSelect } from "@/components/ui/CustomSelect";

import {
  propertyTypes,
  propertyAreas,
  propertyStatuses,
  propertySortOptions,
} from "@/data/property-filters";

import {
  getPropertyLocationOptions,
} from "@/lib/property-utils";

import type {
  Property,
  PropertyFilters as Filters,
} from "@/types/property";

type PropertyFiltersProps = {
  filters: Filters;
  properties: Property[];
};

export function PropertyFilters({
  filters,
  properties,
}: PropertyFiltersProps) {
  const propertyLocations =
    getPropertyLocationOptions(properties);

  const filterFields = [
    {
      name: "location",
      label: "Område",
      icon: MapPin,
      options: propertyLocations,
    },
    {
      name: "type",
      label: "Fastighetstyp",
      icon: Building2,
      options: propertyTypes,
    },
    {
      name: "area",
      label: "Yta (m²)",
      icon: Maximize,
      options: propertyAreas,
    },
    {
      name: "status",
      label: "Status",
      icon: ListFilter,
      options: propertyStatuses,
    },
    {
      name: "sort",
      label: "Sortera",
      icon: ArrowDownUp,
      options: propertySortOptions,
    },
  ] as const;

  const filterKey = JSON.stringify(filters);

  return (
    <form
      key={filterKey}
      action="/fastigheter"
      method="get"
      aria-label="Filtrera fastigheter"
      className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {filterFields.map(
          ({ name, label, icon: Icon, options }) => (
            <div
              key={name}
              className="min-w-0"
            >
              <label
                htmlFor={`catalog-${name}`}
                className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground"
              >
                <Icon
                  size={16}
                  strokeWidth={1.5}
                  className="text-primary"
                  aria-hidden="true"
                />

                {label}
              </label>

              <CustomSelect
                id={`catalog-${name}`}
                name={name}
                options={options}
                defaultValue={filters[name]}
                aria-label={label}
              />
            </div>
          )
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-4 border-t border-border pt-5">
        <Link
          href="/fastigheter"
          className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-primary"
        >
          <RotateCcw
            size={16}
            aria-hidden="true"
          />

          Rensa filter
        </Link>

        <Button
          type="submit"
          className="w-full sm:w-auto"
        >
          <Search
            size={18}
            aria-hidden="true"
          />

          Sök fastigheter
        </Button>
      </div>
    </form>
  );
}