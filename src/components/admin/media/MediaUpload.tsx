"use client";

import {
  useActionState,
  useRef,
  useState,
} from "react";

import {
  CloudUpload,
  ImageIcon,
  X,
  LoaderCircle,
  CircleCheck,
} from "lucide-react";

import { uploadMedia } from "@/actions/media";

import { Button } from "@/components/ui/Button";

import {
  MEDIA_CONFIG,
  formatFileSize,
} from "@/data/media-config";

import { cn } from "@/lib/utils";

import type {
  MediaActionState,
} from "@/types/admin-media";

export function MediaUpload() {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const [file, setFile] =
    useState<File | null>(null);

  const [alt, setAlt] = useState("");

  const [dragging, setDragging] =
    useState(false);

  const [localError, setLocalError] =
    useState("");

  const [state, formAction, pending] =
  useActionState<MediaActionState, FormData>(
    async (previousState, formData) => {
        if (!file) {
          return {
            error: "Välj en bild.",
          };
        }

        formData.set("file", file);
        formData.set("alt", alt);

        const result = await uploadMedia(
          previousState,
          formData
        );

        if (result.success) {
          setFile(null);
          setAlt("");

          if (inputRef.current) {
            inputRef.current.value = "";
          }
        }

        return result;
      },
      {}
    );

  function selectFile(selected: File) {
    setLocalError("");

    if (
      !MEDIA_CONFIG.allowedMimeTypes.includes(
        selected.type
      )
    ) {
      setLocalError(
        "Endast JPEG, PNG och WebP tillåts."
      );

      return;
    }

    if (
      selected.size >
      MEDIA_CONFIG.maxFileSize
    ) {
      setLocalError(
        "Bilden får vara högst 4 MiB."
      );

      return;
    }

    setFile(selected);
  }

  function clearFile() {
    setFile(null);
    setLocalError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-card"
    >
      <div>
        <h2 className="font-display text-2xl">
          Ladda upp bild
        </h2>

        <p className="mt-2 text-sm text-muted">
          Bilder optimeras automatiskt
          för webbplatsen.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="Välj bild"
        className="hidden"
        disabled={pending}
        onChange={(event) => {
          const selected =
            event.target.files?.[0];

          if (selected) {
            selectFile(selected);
          }
        }}
      />

      <div
        onDragOver={(event) => {
          event.preventDefault();

          if (!pending) {
            setDragging(true);
          }
        }}

        onDragLeave={() =>
          setDragging(false)
        }

        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);

          if (pending) {
            return;
          }

          const selected =
            event.dataTransfer.files[0];

          if (selected) {
            selectFile(selected);
          }
        }}

        className={cn(
          "rounded-card border-2 border-dashed p-8 text-center transition-colors sm:p-12",

          dragging
            ? "border-primary bg-primary/10"
            : "border-border bg-background"
        )}
      >
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CloudUpload
            size={32}
            strokeWidth={1.5}
          />
        </div>

        <h3 className="mt-5 font-display text-xl">
          Dra och släpp en bild här
        </h3>

        <p className="mt-2 text-sm text-muted">
          eller välj en fil från din dator
        </p>

        <Button
          type="button"
          className="mt-5"
          disabled={pending}
          onClick={() =>
            inputRef.current?.click()
          }
        >
          Välj bild
        </Button>

        <p className="mt-4 text-xs text-muted">
          JPEG, PNG, WebP · Max 4 MiB
        </p>
      </div>

      {file && (
        <div className="flex items-center gap-4 rounded-button border border-border bg-background p-4">
          <ImageIcon
            size={26}
            className="shrink-0 text-primary"
          />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {file.name}
            </p>

            <p className="mt-1 text-xs text-muted">
              {formatFileSize(file.size)}
            </p>
          </div>

          <button
            type="button"
            onClick={clearFile}
            disabled={pending}
            aria-label="Ta bort vald bild"
            className="p-2 text-muted hover:text-red-600"
          >
            <X size={20} />
          </button>
        </div>
      )}

      <div>
        <label
          htmlFor="media-alt"
          className="mb-2 block text-sm font-medium"
        >
          Alternativtext (valfritt)
        </label>

        <input
          id="media-alt"
          value={alt}
          onChange={(event) =>
            setAlt(event.target.value)
          }
          maxLength={300}
          disabled={pending}
          placeholder="Beskriv vad bilden visar..."
          className="h-11 w-full rounded-button border border-border bg-surface px-4 text-sm"
        />

        <p className="mt-2 text-xs text-muted">
          Hjälper besökare som använder
          skärmläsare att förstå bilden.
        </p>
      </div>

      {(localError || state.error) && (
        <p
          role="alert"
          className="rounded-button bg-red-50 p-4 text-sm text-red-700"
        >
          {localError || state.error}
        </p>
      )}

      {state.success && !file && !localError && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-button bg-green-50 p-4 text-sm text-green-700"
        >
          <CircleCheck size={20} />

          {state.message}
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={pending || !file}
        className="w-full sm:w-auto"
      >
        {pending ? (
          <LoaderCircle
            size={18}
            className="animate-spin"
          />
        ) : (
          <CloudUpload size={18} />
        )}

        {pending
          ? "Laddar upp..."
          : "Ladda upp bild"}
      </Button>
    </form>
  );
}