"use client";

import { useActionState, useRef, useState } from "react";
import { Trash2, LoaderCircle } from "lucide-react";

import { deleteProperty } from "@/actions/properties";
import { Button } from "@/components/ui/Button";

type Props = {
  id: string;
  title: string;
};

export function DeletePropertyButton({
  id,
  title,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [confirmed, setConfirmed] = useState(false);

  const [state, formAction, pending] =
    useActionState(
      deleteProperty.bind(null, id),
      {}
    );

  function openDialog() {
    setConfirmed(false);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
    setConfirmed(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-label={`Ta bort ${title}`}
        className="flex size-10 items-center justify-center rounded-button border border-border text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
      >
        <Trash2 size={17} aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`delete-title-${id}`}
        onCancel={(event) => {
          if (pending) {
            event.preventDefault();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-border bg-surface p-6 text-foreground shadow-elevated backdrop:bg-black/50 sm:p-8"
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Trash2 size={24} aria-hidden="true" />
        </div>

        <h2
          id={`delete-title-${id}`}
          className="mt-5 font-display text-2xl"
        >
          Ta bort fastighet?
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          Du är på väg att permanent ta bort
          {" "}<strong>{title}</strong>.
          Åtgärden kan inte ångras.
        </p>

        <p className="mt-4 rounded-button bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
          Vill du bara dölja fastigheten?
          Välj Arkiverad istället.
        </p>

        <form action={formAction} className="mt-6">
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              name="confirmation"
              value="DELETE"
              checked={confirmed}
              onChange={(event) =>
                setConfirmed(event.target.checked)
              }
              className="mt-1 size-4 accent-primary"
              disabled={pending}
              required
            />

            Jag bekräftar att fastigheten ska tas bort.
          </label>

          {state.error && (
            <p
              role="alert"
              className="mt-4 text-sm text-red-600"
            >
              {state.error}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={closeDialog}
              disabled={pending}
              className="flex-1"
            >
              Avbryt
            </Button>

            <button
              type="submit"
              disabled={pending || !confirmed}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-button bg-red-700 px-4 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-50"
            >
              {pending && (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              )}

              Ta bort
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}