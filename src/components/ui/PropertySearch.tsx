import {
  MapPin,
  Building2,
  Maximize,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { CustomSelect } from "@/components/ui/CustomSelect";

import {
  propertyTypes,
  propertyAreas,
} from "@/data/property-filters";

import {
  getWebsiteProperties,
} from "@/lib/public/website";

import {
  getPropertyLocationOptions,
} from "@/lib/property-utils";

export async function PropertySearch() {
  const properties =
    await getWebsiteProperties();

  const propertyLocations =
    getPropertyLocationOptions(properties);

  const filters = [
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
  ];

  return (
    <form
      action="/fastigheter"
      method="get"
      aria-label="Sök fastigheter"
      className="grid gap-4 rounded-card border border-border bg-surface p-4 shadow-elevated sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-center lg:gap-0 lg:p-5"
    >
      {filters.map(
        ({ name, label, icon: Icon, options }) => (
          <div
            key={name}
            className="flex min-w-0 items-center gap-4 rounded-button bg-background p-4 lg:rounded-none lg:border-r lg:border-border lg:bg-transparent lg:px-6 lg:py-2"
          >
            <Icon
              size={23}
              strokeWidth={1.5}
              className="shrink-0 text-primary"
              aria-hidden="true"
            />

            <div className="min-w-0 flex-1">
              <label
                htmlFor={`property-${name}`}
                className="block text-sm font-semibold text-foreground"
              >
                {label}
              </label>

              <CustomSelect
                id={`property-${name}`}
                name={name}
                options={options}
                defaultValue=""
                variant="minimal"
                aria-label={label}
                wrapperClassName="mt-1"
              />
            </div>
          </div>
        )
      )}

      <div className="lg:pl-5">
        <Button
          type="submit"
          size="lg"
          className="w-full whitespace-nowrap"
        >
          <Search
            size={19}
            aria-hidden="true"
          />

          Sök objekt
        </Button>
      </div>
    </form>
  );
}