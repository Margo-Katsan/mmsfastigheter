import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { PropertyCard } from "@/components/ui/PropertyCard";

import {
  getWebsiteProperties,
} from "@/lib/public/website";

import {
  getRelatedProperties,
} from "@/lib/property-utils";

import type {
  Property,
} from "@/types/property";

type RelatedPropertiesProps = {
  property: Property;
};

export async function RelatedProperties({
  property,
}: RelatedPropertiesProps) {
  const properties = await getWebsiteProperties();

  const related = getRelatedProperties(
    property,
    3,
    properties
  );

  if (related.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="related-properties-heading"
      className="border-t border-border bg-surface py-10 sm:py-12 lg:py-16"
    >
      <Container>

        {/* Section heading */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="related-properties-heading"
            className="min-w-0 font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl"
          >
            Andra fastigheter
          </h2>

          <Link
            href="/fastigheter"
            className="group inline-flex shrink-0 items-center gap-2 self-start text-sm font-semibold text-primary transition-colors hover:text-accent-dark hover:underline lg:self-auto"
          >
            Se alla fastigheter

            <ArrowRight
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
              className="shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Related properties */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <PropertyCard
              key={item.id}
              property={item}
            />
          ))}
        </div>

      </Container>
    </section>
  );
}