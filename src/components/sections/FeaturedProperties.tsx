import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  getWebsiteFeaturedProperties,
} from "@/lib/public/website";

import { Container } from "@/components/ui/Container";
import { PropertyCard } from "@/components/ui/PropertyCard";

export async function FeaturedProperties() {
  const featuredProperties =
    await getWebsiteFeaturedProperties(6);

  if (featuredProperties.length === 0) {
    return null;
  }

  return (
    <section
      id="fastigheter"
      aria-labelledby="featured-properties-heading"
      className="bg-background py-10 sm:py-12 lg:py-16"
    >
      <Container>

        {/* Section heading */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="featured-properties-heading"
            className="min-w-0 font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            Fastigheter till salu och uthyrning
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

        {/* Featured properties */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
            />
          ))}
        </div>

      </Container>
    </section>
  );
}