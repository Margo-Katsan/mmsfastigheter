import { describe, expect, it } from "vitest";

import {
  filterProperties,
  parsePropertyFilters,
  getPropertyLocationOptions,
  getRelatedProperties,
  getPropertyTypeLabel,
} from "@/lib/property-utils";

import type {
  Property,
  PropertyFilters,
} from "@/types/property";

const properties: Property[] = [
  {
    id: "property-1",
    title: "Industrifastighet",
    location: "Landskrona",
    locationSlug: "landskrona",
    type: "industrial",
    status: "Till salu / uthyrning",
    area: 14000,
    description: "Test property",
    href: "/fastigheter/property-1",
  },
  {
    id: "property-2",
    title: "Kommersiell fastighet",
    location: "Skurup",
    locationSlug: "skurup",
    type: "commercial",
    status: "Till uthyrning",
    area: 350,
    description: "Test property",
    href: "/fastigheter/property-2",
  },
  {
    id: "property-3",
    title: "Utvecklingsfastighet",
    location: "Ängelholm",
    locationSlug: "angelholm",
    type: "development",
    status: "Till salu",
    area: 19000,
    description: "Test property",
    href: "/fastigheter/property-3",
  },
  {
    id: "project-1",
    title: "Bostadsprojekt",
    location: "Ystad",
    locationSlug: "ystad",
    type: "residential",
    status: "Projekt",
    apartments: 100,
    description: "Test project",
    href: "/projekt/project-1",
  },
];

const defaultFilters: PropertyFilters = {
  location: "",
  type: "",
  area: "",
  status: "",
  sort: "",
};

describe("filterProperties", () => {
  it("excludes projects from the property catalogue", () => {
    const result = filterProperties(
      properties,
      defaultFilters
    );

    expect(result).toHaveLength(3);

    expect(
      result.every(
        (property) => property.status !== "Projekt"
      )
    ).toBe(true);
  });

  it("filters properties by location", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      location: "landskrona",
    });

    expect(result.map((property) => property.id))
      .toEqual(["property-1"]);
  });

  it("filters properties by type", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      type: "industrial",
    });

    expect(result.map((property) => property.id))
      .toEqual(["property-1"]);
  });

  it("filters properties by area", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      area: "0-500",
    });

    expect(result.map((property) => property.id))
      .toEqual(["property-2"]);
  });

  it("includes sale and rental properties in sale results", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      status: "sale",
    });

    expect(result.map((property) => property.id))
      .toEqual(["property-1", "property-3"]);
  });

  it("includes sale and rental properties in rental results", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      status: "rent",
    });

    expect(result.map((property) => property.id))
      .toEqual(["property-1", "property-2"]);
  });

  it("combines multiple filters", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      location: "landskrona",
      type: "industrial",
      area: "10000+",
      status: "sale",
    });

    expect(result.map((property) => property.id))
      .toEqual(["property-1"]);
  });

  it("sorts properties by ascending area", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      sort: "area-asc",
    });

    expect(result.map((property) => property.area))
      .toEqual([350, 14000, 19000]);
  });

  it("sorts properties by descending area", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      sort: "area-desc",
    });

    expect(result.map((property) => property.area))
      .toEqual([19000, 14000, 350]);
  });

  it("sorts properties by ascending name", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      sort: "name-asc",
    });

    expect(result.map((property) => property.id))
      .toEqual([
        "property-1",
        "property-2",
        "property-3",
      ]);
  });

  it("sorts properties by descending name", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      sort: "name-desc",
    });

    expect(result.map((property) => property.id))
      .toEqual([
        "property-3",
        "property-2",
        "property-1",
      ]);
  });

  it("returns an empty result when no properties match", () => {
    const result = filterProperties(properties, {
      ...defaultFilters,
      location: "stockholm",
    });

    expect(result).toEqual([]);
  });

  it("does not mutate the original property list", () => {
    const original = structuredClone(properties);

    filterProperties(properties, {
      ...defaultFilters,
      sort: "area-desc",
    });

    expect(properties).toEqual(original);
  });

  it("returns an empty list when no properties exist", () => {
    expect(
      filterProperties([], defaultFilters)
    ).toEqual([]);
  });

  it("excludes undefined areas when filtering by size", () => {
    const property: Property = {
      ...properties[0],
      area: undefined,
    };

    const result = filterProperties([property], {
      ...defaultFilters,
      area: "10000+",
    });

    expect(result).toEqual([]);
  });

  it("places properties without an area last when sorting", () => {
    const property: Property = {
      ...properties[0],
      id: "unknown-area",
      area: undefined,
    };

    const result = filterProperties(
      [property, ...properties],
      {
        ...defaultFilters,
        sort: "area-asc",
      }
    );

    expect(result.at(-1)?.id).toBe("unknown-area");
  });
});

describe("area filter boundaries", () => {
  it.each([
    { area: 499, filter: "0-500", matches: true },
    { area: 500, filter: "0-500", matches: false },
    { area: 500, filter: "500-2000", matches: true },
    { area: 1999, filter: "500-2000", matches: true },
    { area: 2000, filter: "500-2000", matches: false },
    { area: 2000, filter: "2000-10000", matches: true },
    { area: 9999, filter: "2000-10000", matches: true },
    { area: 10000, filter: "2000-10000", matches: false },
    { area: 10000, filter: "10000+", matches: true },
  ])(
    "checks area $area against filter $filter",
    ({ area, filter, matches }) => {
      const property: Property = {
        ...properties[0],
        area,
      };

      const result = filterProperties([property], {
        ...defaultFilters,
        area: filter,
      });

      expect(result).toHaveLength(matches ? 1 : 0);
    }
  );
});

describe("parsePropertyFilters", () => {
  it("accepts a valid location", () => {
    const result = parsePropertyFilters(
      { location: "landskrona" },
      properties
    );

    expect(result.location).toBe("landskrona");
  });

  it("rejects invalid filter parameters", () => {
    const result = parsePropertyFilters(
      {
        location: "invalid",
        type: "invalid",
        area: "invalid",
        status: "invalid",
        sort: "invalid",
      },
      properties
    );

    expect(result).toEqual(defaultFilters);
  });

  it("uses the first value of repeated parameters", () => {
    const result = parsePropertyFilters(
      {
        location: ["skurup", "landskrona"],
      },
      properties
    );

    expect(result.location).toBe("skurup");
  });

  it("returns default filters for empty parameters", () => {
    expect(
      parsePropertyFilters({}, properties)
    ).toEqual(defaultFilters);
  });

  it("accepts valid filter combinations", () => {
    const filters = {
      location: "landskrona",
      type: "industrial",
      area: "10000+",
      status: "sale",
      sort: "area-desc",
    };

    expect(
      parsePropertyFilters(filters, properties)
    ).toEqual(filters);
  });
});

describe("getPropertyLocationOptions", () => {
  it("includes the default location option", () => {
    const result =
      getPropertyLocationOptions(properties);

    expect(result[0]).toEqual({
      label: "Alla områden",
      value: "",
    });
  });

  it("excludes locations belonging only to projects", () => {
    const result =
      getPropertyLocationOptions(properties);

    expect(
      result.some(
        (option) => option.value === "ystad"
      )
    ).toBe(false);
  });

  it("removes duplicate locations", () => {
    const result = getPropertyLocationOptions([
      ...properties,
      {
        ...properties[0],
        id: "duplicate-location",
      },
    ]);

    expect(
      result.filter(
        (option) => option.value === "landskrona"
      )
    ).toHaveLength(1);
  });

  it("handles an empty property list", () => {
    expect(
      getPropertyLocationOptions([])
    ).toEqual([
      {
        label: "Alla områden",
        value: "",
      },
    ]);
  });
});

describe("getRelatedProperties", () => {
  it("excludes the current property and projects", () => {
    const result = getRelatedProperties(
      properties[0],
      3,
      properties
    );

    expect(result.map((property) => property.id))
      .toEqual(["property-2", "property-3"]);
  });

  it("respects the requested result limit", () => {
    const result = getRelatedProperties(
      properties[0],
      1,
      properties
    );

    expect(result).toHaveLength(1);
  });

  it("prioritizes properties of the same type", () => {
    const similarProperty: Property = {
      ...properties[0],
      id: "similar-property",
      location: "Malmö",
      locationSlug: "malmo",
    };

    const result = getRelatedProperties(
      properties[0],
      3,
      [...properties, similarProperty]
    );

    expect(result[0].id).toBe("similar-property");
  });

  it("returns an empty list when no related properties exist", () => {
    const result = getRelatedProperties(
      properties[0],
      3,
      [properties[0]]
    );

    expect(result).toEqual([]);
  });
});

describe("getPropertyTypeLabel", () => {
  it("returns Swedish property type labels", () => {
    expect(getPropertyTypeLabel("residential"))
      .toBe("Bostadsfastighet");

    expect(getPropertyTypeLabel("commercial"))
      .toBe("Kommersiell fastighet");

    expect(getPropertyTypeLabel("industrial"))
      .toBe("Industrifastighet");

    expect(getPropertyTypeLabel("development"))
      .toBe("Utvecklingsfastighet");
  });
});