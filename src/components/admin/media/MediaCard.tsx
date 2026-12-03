"use client";

import {
  useActionState,
  useState,
} from "react";

import Image from "next/image";

import {
  Copy,
  Check,
  ExternalLink,
  Save,
} from "lucide-react";

import { updateMediaAlt } from "@/actions/media";

import {
  formatFileSize,
} from "@/data/media-config";

import { Button } from "@/components/ui/Button";

import type {
  AdminMediaAsset,
} from "@/types/admin-media";

export function MediaCard({
  asset,
}: {
  asset: AdminMediaAsset;
}) {
  const [copied, setCopied] =
    useState(false);

  const [copyError, setCopyError] =
    useState(false);

  const [alt, setAlt] =
    useState(asset.alt ?? "");

  const [state, formAction, pending] =
    useActionState(
      updateMediaAlt.bind(null, asset.id),
      {}
    );

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(
        asset.url
      );

      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <article className="min-w-0 overflow-hidden rounded-card border border-border bg-surface shadow-card">
      {asset.deletionPending && (
  <div
    role="status"
    className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800"
  >
    Väntar på borttagning
  </div>
)}
      <div className="relative aspect-[4/3] overflow-hidden border-b border-border bg-background">
        <Image
          src={asset.url}
          alt={asset.alt || asset.filename}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 350px"
          className="object-contain"
        />
      </div>

      <div className="space-y-4 p-5">
        <div>
          <h3
            title={asset.filename}
            className="truncate text-sm font-semibold text-foreground"
          >
            {asset.filename}
          </h3>

          <p className="mt-2 text-xs text-muted">
            {formatFileSize(asset.size)}

            {asset.width && asset.height
              ? ` · ${asset.width} × ${asset.height}`
              : ""}
          </p>

          <p className="mt-1 text-xs text-muted">
            {new Intl.DateTimeFormat(
              "sv-SE",
              {
                dateStyle: "medium",
                timeZone: "Europe/Stockholm",
              }
            ).format(asset.createdAt)}
          </p>
        </div>

        <form
          action={formAction}
          className="space-y-3"
        >
          <label
            htmlFor={`alt-${asset.id}`}
            className="block text-xs font-medium"
          >
            Alternativtext
          </label>

          <input
            id={`alt-${asset.id}`}
            name="alt"
            value={alt}
            onChange={(event) =>
              setAlt(event.target.value)
            }
            maxLength={300}
            disabled={
  pending || asset.deletionPending
}
            className="h-10 w-full rounded-button border border-border bg-surface px-3 text-xs"
          />

          <Button
            type="submit"
            size="sm"
            variant="outline"
            disabled={asset.deletionPending}
            className="w-full"
          >
            <Save size={15} />

            {pending
              ? "Sparar..."
              : "Spara text"}
          </Button>

          {state.error && (
            <p
              role="alert"
              className="text-xs text-red-600"
            >
              {state.error}
            </p>
          )}

          {state.success && (
            <p
              role="status"
              className="text-xs text-green-700"
            >
              Sparat.
            </p>
          )}
        </form>

        <div className="flex items-center gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={copyUrl}
            aria-label="Kopiera bildlänk"
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-button border border-border text-xs text-primary hover:bg-primary/5"
          >
            {copied ? (
              <Check size={15} />
            ) : (
              <Copy size={15} />
            )}

            {copied
              ? "Kopierad"
              : "Kopiera länk"}
          </button>

          <a
            href={asset.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Öppna bilden"
            className="flex size-10 items-center justify-center rounded-button border border-border text-primary hover:bg-primary/5"
          >
            <ExternalLink size={16} />
          </a>
        </div>

        {copyError && (
          <p
            role="alert"
            className="text-xs text-red-600"
          >
            Länken kunde inte kopieras.
          </p>
        )}
      </div>
    </article>
    
  );
}