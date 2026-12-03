import { Suspense } from "react";
import type { Metadata } from "next";

import {
  ProjectList,
} from "@/components/admin/projects/ProjectList";

export const metadata: Metadata = {
  title: "Projekt",
};

type Props = {
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
};

export default function AdminProjectsPage({
  searchParams,
}: Props) {
  return (
    <Suspense fallback={<ProjectsSkeleton />}>
      <ProjectList searchParams={searchParams} />
    </Suspense>
  );
}

function ProjectsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar projekt"
      className="animate-pulse space-y-8"
    >
      <div className="h-10 w-56 rounded bg-border" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 rounded-card border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-24 rounded-card border border-border bg-surface" />

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-96 rounded-card border border-border bg-surface" />

        <div className="h-96 rounded-card border border-border bg-surface" />
      </div>
    </div>
  );
}