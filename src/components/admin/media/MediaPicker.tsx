"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  Images,
  Search,
  X,
  Check,
  ImageIcon,
  ExternalLink,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

import type {
  MediaOption,
  LegacyImageOption,
} from "@/types/admin-media";

type Props = {
  name: string;
  value: string;
  onChange: (value: string) => void;

  assets: MediaOption[];

  legacyOptions?: readonly LegacyImageOption[];

  disabled?: boolean;
};

export function MediaPicker({
  name,
  value,
  onChange,
  assets,
  legacyOptions = [],
  disabled = false,
}: Props) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const [search, setSearch] =
    useState("");

  const [selected, setSelected] =
    useState(value);

  const options = [
    ...assets.map((asset) => ({
      url: asset.url,
      label: asset.filename,
      alt: asset.alt ?? asset.filename,
      source: "Mediebibliotek",
    })),

    ...legacyOptions
      .filter(
        (option) =>
          option.value &&
          !assets.some(
            (asset) =>
              asset.url === option.value
          )
      )
      .map((option) => ({
        url: option.value,
        label: option.label,
        alt: option.label,
        source: "Befintlig bild",
      })),
  ];

  const uniqueOptions = Array.from(
    new Map(
      options.map((option) => [
        option.url,
        option,
      ])
    ).values()
  );

  const filteredOptions =
    uniqueOptions.filter((option) => {
      const query = search
        .trim()
        .toLowerCase();

      return (
        option.label
          .toLowerCase()
          .includes(query) ||
        option.alt
          .toLowerCase()
          .includes(query)
      );
    });

  const currentImage = uniqueOptions.find(
    (option) => option.url === value
  );

  function openDialog() {
    setSelected(value);
    setSearch("");

    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function confirmSelection() {
    onChange(selected);
    closeDialog();
  }

  return (
    <div className="space-y-3">
      <input
        type="hidden"
        name={name}
        value={value}
      />

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={openDialog}
          className="flex-1"
        >
          <Images size={17} />

          {value
            ? "Byt bild"
            : "Välj bild"}
        </Button>

        {value && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange("")}
            aria-label="Ta bort vald bild"
            className="flex size-11 items-center justify-center rounded-button border border-border text-red-600 hover:bg-red-50"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {value && (
        <p className="break-all text-xs text-muted">
          {currentImage?.label ??
            value.split("/").pop()}
        </p>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby={`${name}-picker-title`}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto rounded-card border border-border bg-surface p-0 text-foreground shadow-elevated backdrop:bg-black/50"
      >
        <div className="sticky top-0 z-10 border-b border-border bg-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id={`${name}-picker-title`}
                className="font-display text-2xl"
              >
                Välj bild
              </h2>

              <p className="mt-2 text-sm text-muted">
                Välj en bild från mediebiblioteket.
              </p>
            </div>

            <button
              type="button"
              onClick={closeDialog}
              aria-label="Stäng"
              className="flex size-10 items-center justify-center rounded-button hover:bg-background"
            >
              <X size={22} />
            </button>
          </div>

          <div className="relative mt-5">
            <Search
              size={18}
              className="absolute left-3 top-3.5 text-muted"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Sök bilder..."
              aria-label="Sök bilder"
              className="h-11 w-full rounded-button border border-border bg-background pl-10 pr-4 text-sm"
            />
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {filteredOptions.length === 0 ? (
            <div className="py-12 text-center">
              <ImageIcon
                size={44}
                className="mx-auto text-muted"
                strokeWidth={1.3}
              />

              <p className="mt-4 font-medium">
                Inga bilder hittades
              </p>

              <p className="mt-2 text-sm text-muted">
                Ändra sökningen eller ladda
                upp en ny bild.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filteredOptions.map((option) => {
                const isSelected =
                  selected === option.url;

                return (
                  <button
                    key={option.url}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelected(option.url)
                    }
                    className={cn(
                      "relative min-w-0 overflow-hidden rounded-button border-2 text-left transition-colors",

                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <div className="relative aspect-[4/3] bg-background">
                      <Image
                        src={option.url}
                        alt={option.alt}
                        fill
                        sizes="(max-width: 640px) 45vw, 240px"
                        className="object-contain"
                      />

                      {isSelected && (
                        <span className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-primary text-white">
                          <Check size={17} />
                        </span>
                      )}
                    </div>

                    <div className="p-3">
                      <p
                        title={option.label}
                        className="truncate text-xs font-medium"
                      >
                        {option.label}
                      </p>

                      <p className="mt-1 text-[11px] text-muted">
                        {option.source}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <Link
            href="/admin/media"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ExternalLink size={16} />

            Öppna mediebiblioteket
          </Link>

          <p className="mt-2 text-xs text-muted">
            Om du laddar upp en ny bild i en
            annan flik behöver du uppdatera
            formuläret för att se bilden.
            Spara först dina ändringar.
          </p>
        </div>

        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface p-5 sm:p-6">
          <p className="text-sm text-muted">
            {selected
              ? "1 bild vald"
              : "Ingen bild vald"}
          </p>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={closeDialog}
            >
              Avbryt
            </Button>

            <Button
              type="button"
              disabled={!selected}
              onClick={confirmSelection}
            >
              <Check size={17} />

              Använd bild
            </Button>
          </div>
        </div>
      </dialog>
    </div>
  );
}