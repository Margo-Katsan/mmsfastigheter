import { Suspense } from "react";
import type { Metadata } from "next";

import {
  PropertyList,
} from "@/components/admin/properties/PropertyList";

export const metadata: Metadata = {
  title: "Fastigheter",
};

type Props = {
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
};

export default function AdminPropertiesPage({
  searchParams,
}: Props) {
  return (
    <Suspense fallback={<PropertiesSkeleton />}>
      <PropertyList searchParams={searchParams} />
    </Suspense>
  );
}

function PropertiesSkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar fastigheter"
      className="animate-pulse space-y-8"
    >
      <div className="h-10 w-64 rounded bg-border" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 rounded-card border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-24 rounded-card border border-border bg-surface" />

      <div className="h-80 rounded-card border border-border bg-surface" />
    </div>
  );
}