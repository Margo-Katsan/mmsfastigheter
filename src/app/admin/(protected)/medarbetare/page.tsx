import { Suspense } from "react";
import type { Metadata } from "next";

import {
  TeamList,
} from "@/components/admin/team/TeamList";

export const metadata: Metadata = {
  title: "Medarbetare",
};

type Props = {
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
};

export default function AdminTeamPage({
  searchParams,
}: Props) {
  return (
    <Suspense fallback={<TeamSkeleton />}>
      <TeamList searchParams={searchParams} />
    </Suspense>
  );
}

function TeamSkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar medarbetare"
      className="animate-pulse space-y-8"
    >
      <div className="h-10 w-64 rounded bg-border" />

      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-36 rounded-card border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-24 rounded-card border border-border bg-surface" />

      <div className="grid gap-6 md:grid-cols-2">
        <div className="h-96 rounded-card border border-border bg-surface" />

        <div className="h-96 rounded-card border border-border bg-surface" />
      </div>
    </div>
  );
}