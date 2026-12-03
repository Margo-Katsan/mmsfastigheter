"use client";

import {
  useActionState,
  useRef,
} from "react";

import {
  Trash2,
  AlertTriangle,
  LoaderCircle,
  LockKeyhole,
  RotateCw,
} from "lucide-react";

import { deleteMedia } from "@/actions/media";

import { Button } from "@/components/ui/Button";

import type {
  MediaActionState,
} from "@/types/admin-media";

type Props = {
  id: string;
  filename: string;
  inUse: boolean;
  deletionPending: boolean;
};

export function DeleteMediaButton({
  id,
  filename,
  inUse,
  deletionPending,
}: Props) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const [state, formAction, pending] =
    useActionState<MediaActionState, FormData>(
      deleteMedia.bind(null, id),
      {}
    );

  if (inUse) {
    return (
      <button
        type="button"
        disabled
        className="flex h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-button border border-border bg-background text-xs text-muted"
      >
        <LockKeyhole size={15} />

        Kan inte tas bort
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() =>
          dialogRef.current?.showModal()
        }
        className="flex h-10 w-full items-center justify-center gap-2 rounded-button border border-red-200 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
      >
        {deletionPending ? (
          <RotateCw size={16} />
        ) : (
          <Trash2 size={16} />
        )}

        {deletionPending
          ? "Försök igen"
          : "Ta bort bild"}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`delete-media-${id}`}
        onCancel={(event) => {
          if (pending) {
            event.preventDefault();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-border bg-surface p-6 text-foreground shadow-elevated backdrop:bg-black/50"
      >
        <div className="space-y-5">
          <div className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle size={27} />
          </div>

          <div>
            <h2
              id={`delete-media-${id}`}
              className="font-display text-2xl"
            >
              Ta bort bild?
            </h2>

            <p className="mt-3 break-all text-sm font-medium">
              {filename}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              Bilden tas bort permanent från
              mediebiblioteket och bildlagringen.
              Åtgärden kan inte ångras.
            </p>
          </div>

          <form
            action={formAction}
            className="space-y-4"
          >
            <input
              type="hidden"
              name="confirmation"
              value="DELETE"
            />

            {state.error && (
              <p
                role="alert"
                className="rounded-button bg-red-50 p-3 text-sm text-red-700"
              >
                {state.error}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() =>
                  dialogRef.current?.close()
                }
              >
                Avbryt
              </Button>

              <button
                type="submit"
                disabled={pending}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-button bg-red-700 px-5 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-50"
              >
                {pending ? (
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2 size={17} />
                )}

                {pending
                  ? "Tar bort..."
                  : "Ta bort"}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}