"use client";

import {
  useActionState,
  useRef,
  useState,
} from "react";

import {
  Trash2,
  LoaderCircle,
} from "lucide-react";

import {
  deleteTeamMember,
} from "@/actions/team";

import { Button } from "@/components/ui/Button";

type Props = {
  id: string;
  name: string;
};

export function DeleteTeamMemberButton({
  id,
  name,
}: Props) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const [confirmed, setConfirmed] =
    useState(false);

  const [state, formAction, pending] =
    useActionState(
      deleteTeamMember.bind(null, id),
      {}
    );

  function closeDialog() {
    dialogRef.current?.close();
    setConfirmed(false);
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Ta bort ${name}`}
        onClick={() => {
          setConfirmed(false);
          dialogRef.current?.showModal();
        }}
        className="flex size-11 items-center justify-center rounded-button border border-border text-red-600 transition-colors hover:bg-red-50"
      >
        <Trash2 size={18} />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`delete-member-${id}`}
        onCancel={(event) => {
          if (pending) {
            event.preventDefault();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-border bg-surface p-8 text-foreground shadow-elevated backdrop:bg-black/50"
      >
        <div className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Trash2 size={24} />
        </div>

        <h2
          id={`delete-member-${id}`}
          className="mt-5 font-display text-2xl"
        >
          Ta bort medarbetare?
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          Du är på väg att permanent ta bort{" "}
          <strong>{name}</strong>.
          Åtgärden kan inte ångras.
        </p>

        <p className="mt-4 rounded-button bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
          Vill du bara dölja medarbetaren?
          Inaktivera medarbetaren istället.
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

            Jag bekräftar borttagningen.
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
              className="flex-1"
              onClick={closeDialog}
              disabled={pending}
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