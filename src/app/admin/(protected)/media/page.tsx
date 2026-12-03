import { Suspense } from "react";
import type { Metadata } from "next";

import {
  MediaLibrary,
} from "@/components/admin/media/MediaLibrary";

export const metadata: Metadata = {
  title: "Mediebibliotek",
};

type Props = {
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
};

export default function AdminMediaPage({
  searchParams,
}: Props) {
  return (
    <Suspense fallback={<MediaSkeleton />}>
      <MediaLibrary
        searchParams={searchParams}
      />
    </Suspense>
  );
}

function MediaSkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar mediebibliotek"
      className="animate-pulse space-y-8"
    >
      <div className="h-10 w-64 rounded bg-border" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-36 rounded-card border border-border bg-surface" />

        <div className="h-36 rounded-card border border-border bg-surface" />
      </div>

      <div className="h-80 rounded-card border border-border bg-surface" />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({
          length: 3,
        }).map((_, index) => (
          <div
            key={index}
            className="h-72 rounded-card border border-border bg-surface"
          />
        ))}
      </div>
    </div>
  );
}