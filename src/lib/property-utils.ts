import {
  propertyTypes,
  propertyAreas,
  propertyStatuses,
  propertySortOptions,
} from "@/data/property-filters";

import type {
  Property,
  PropertyFilters,
  PropertySearchParams,
} from "@/types/property";

type FilterOption = {
  label: string;
  value: string;
};

function getValidParam(
  value: string | string[] | undefined,
  options: readonly FilterOption[]
): string {
  const param = Array.isArray(value)
    ? value[0]
    : value;

  return options.some(
    (option) => option.value === param
  )
    ? param ?? ""
    : "";
}

export function getPropertyLocationOptions(
  properties: Property[]
): FilterOption[] {
  const locations = Array.from(
    new Map(
      properties
        .filter(
          (property) =>
            property.status !== "Projekt" &&
            Boolean(property.locationSlug)
        )
        .map((property) => [
          property.locationSlug,
          {
            label: property.location,
            value: property.locationSlug,
          },
        ])
    ).values()
  ).sort((a, b) =>
    a.label.localeCompare(b.label, "sv-SE")
  );

  return [
    {
      label: "Alla områden",
      value: "",
    },
    ...locations,
  ];
}

export function parsePropertyFilters(
  params: PropertySearchParams,
  properties: Property[]
): PropertyFilters {
  const locationOptions =
    getPropertyLocationOptions(properties);

  return {
    location: getValidParam(
      params.location,
      locationOptions
    ),

    type: getValidParam(
      params.type,
      propertyTypes
    ),

    area: getValidParam(
      params.area,
      propertyAreas
    ),

    status: getValidParam(
      params.status,
      propertyStatuses
    ),

    sort: getValidParam(
      params.sort,
      propertySortOptions
    ),
  };
}

function matchesArea(
  area: number | undefined,
  filter: string
): boolean {
  if (!filter) {
    return true;
  }

  if (area === undefined) {
    return false;
  }

  switch (filter) {
    case "0-500":
      return area >= 0 && area < 500;

    case "500-2000":
      return area >= 500 && area < 2000;

    case "2000-10000":
      return area >= 2000 && area < 10000;

    case "10000+":
      return area >= 10000;

    default:
      return true;
  }
}

function matchesStatus(
  status: Property["status"],
  filter: string
): boolean {
  switch (filter) {
    case "sale":
      return (
        status === "Till salu" ||
        status === "Till salu / uthyrning"
      );

    case "rent":
      return (
        status === "Till uthyrning" ||
        status === "Till salu / uthyrning"
      );

    default:
      return true;
  }
}

export function filterProperties(
  properties: Property[],
  filters: PropertyFilters
): Property[] {
  const filtered = properties.filter(
    (property) => {
      if (property.status === "Projekt") {
        return false;
      }

      const locationMatches =
        !filters.location ||
        property.locationSlug ===
          filters.location;

      const typeMatches =
        !filters.type ||
        property.type === filters.type;

      const areaMatches = matchesArea(
        property.area,
        filters.area
      );

      const statusMatches = matchesStatus(
        property.status,
        filters.status
      );

      return (
        locationMatches &&
        typeMatches &&
        areaMatches &&
        statusMatches
      );
    }
  );

  switch (filters.sort) {
    case "area-desc":
      return filtered.sort((a, b) => {
        if (a.area === undefined) {
          return b.area === undefined ? 0 : 1;
        }

        if (b.area === undefined) {
          return -1;
        }

        return b.area - a.area;
      });

    case "area-asc":
      return filtered.sort((a, b) => {
        if (a.area === undefined) {
          return b.area === undefined ? 0 : 1;
        }

        if (b.area === undefined) {
          return -1;
        }

        return a.area - b.area;
      });

    case "name-asc":
      return filtered.sort((a, b) =>
        a.title.localeCompare(
          b.title,
          "sv-SE"
        )
      );

    case "name-desc":
      return filtered.sort((a, b) =>
        b.title.localeCompare(
          a.title,
          "sv-SE"
        )
      );

    default:
      return filtered;
  }
}

export function getRelatedProperties(
  property: Property,
  limit: number,
  properties: Property[]
): Property[] {
  return properties
    .filter(
      (item) =>
        item.id !== property.id &&
        item.status !== "Projekt"
    )
    .sort((a, b) => {
      const aScore =
        Number(a.type === property.type) * 2 +
        Number(
          a.locationSlug ===
            property.locationSlug
        );

      const bScore =
        Number(b.type === property.type) * 2 +
        Number(
          b.locationSlug ===
            property.locationSlug
        );

      return bScore - aScore;
    })
    .slice(0, limit);
}

const propertyTypeLabels: Record<
  Property["type"],
  string
> = {
  residential: "Bostadsfastighet",
  commercial: "Kommersiell fastighet",
  industrial: "Industrifastighet",
  development: "Utvecklingsfastighet",
};

export function getPropertyTypeLabel(
  type: Property["type"]
): string {
  return propertyTypeLabels[type];
}