import Link from "next/link";

import {
  Images,
  HardDrive,
  Search,
} from "lucide-react";

import { getAdminMedia } from "@/lib/admin/media";

import { Suspense } from "react";

import {
  MediaUsage,
} from "./MediaUsage";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  AdminStatCard,
} from "@/components/admin/ui/AdminStatCard";

import {
  formatFileSize,
} from "@/data/media-config";

import { Button } from "@/components/ui/Button";

import { MediaUpload } from "./MediaUpload";
import { MediaCard } from "./MediaCard";

type SearchParams = Record<
  string,
  string | string[] | undefined
>;

export async function MediaLibrary({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const search =
    typeof params.search === "string"
      ? params.search.trim().slice(0, 100)
      : "";

  const {
  assets,
  statistics,
  canDelete,
} = await getAdminMedia(search);

  return (
    <div className="space-y-8">
      <AdminPageHeading
        eyebrow="Administration / Media"
        title="Mediebibliotek"
        description="Hantera bilder för fastigheter, projekt och medarbetare."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <AdminStatCard
          label="Antal bilder"
          value={statistics.total}
          icon={Images}
        />

        <section className="rounded-card border border-border bg-surface p-6 shadow-card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">
              Lagringsutrymme
            </p>

            <div className="flex size-11 items-center justify-center rounded-button bg-primary/5 text-primary">
              <HardDrive size={21} />
            </div>
          </div>

          <p className="mt-5 font-display text-3xl text-foreground">
            {formatFileSize(
              statistics.storageSize
            )}
          </p>

          <p className="mt-2 text-xs text-muted">
            Totalt för registrerade bilder
          </p>
        </section>
      </div>

      <MediaUpload />

      <form
        action="/admin/media"
        method="GET"
        key={search}
        className="rounded-card border border-border bg-surface p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-3.5 text-muted"
            />

            <input
              type="search"
              name="search"
              aria-label="Sök bilder"
              defaultValue={search}
              placeholder="Sök filnamn eller alternativtext..."
              maxLength={100}
              className="h-11 w-full rounded-button border border-border bg-surface pl-10 pr-4 text-sm"
            />
          </div>

          <Button type="submit">
            Sök
          </Button>
        </div>

        {search && (
          <Link
            href="/admin/media"
            className="mt-4 inline-block text-sm text-primary hover:underline"
          >
            Rensa sökning
          </Link>
        )}
      </form>

      {assets.length === 0 ? (
        <div className="rounded-card border border-border bg-surface p-12 text-center">
          <Images
            size={44}
            strokeWidth={1.3}
            className="mx-auto text-muted"
          />

          <h2 className="mt-5 font-display text-2xl">
            Inga bilder hittades
          </h2>

          <p className="mt-3 text-sm text-muted">
            {search
              ? "Prova en annan sökning."
              : "Ladda upp din första bild för att komma igång."}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {assets.map((asset) => (
  <div
    key={asset.id}
    className="min-w-0 space-y-3"
  >
    <MediaCard asset={asset} />

    <Suspense
      fallback={
        <p className="text-xs text-muted">
          Kontrollerar användning...
        </p>
      }
    >
      <MediaUsage
  id={asset.id}
  filename={asset.filename}
  canDelete={canDelete}
/>
    </Suspense>
  </div>
))}
        </div>
      )}

      <p className="text-sm text-muted">
        Visar {assets.length} av{" "}
        {statistics.total} bilder
      </p>
    </div>
  );
}