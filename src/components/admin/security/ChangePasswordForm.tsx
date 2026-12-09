"use client";

import {
  useActionState,
  useState,
} from "react";

import {
  ChevronDown,
  Eye,
  EyeOff,
  LockKeyhole,
  LoaderCircle,
  Save,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

import {
  changePassword,
} from "@/actions/password";

import type {
  ChangePasswordActionState,
} from "@/types/security";

const initialState: ChangePasswordActionState = {};

export function ChangePasswordForm() {
  const [expanded, setExpanded] =
    useState(false);

  return (
    <section className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-button bg-primary/8 text-primary">
            <LockKeyhole
              size={22}
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <h2 className="font-sans text-base font-semibold text-foreground">
              Lösenord
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-muted">
              Ändra lösenordet för ditt konto.
            </p>
          </div>
        </div>

        {!expanded && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setExpanded(true)
            }
            aria-expanded={false}
            aria-controls="change-password-form"
          >
            Ändra lösenord

            <ChevronDown
              size={16}
              aria-hidden="true"
            />
          </Button>
        )}
      </div>

      {expanded && (
        <div
          id="change-password-form"
          className="mt-6 border-t border-border pt-6"
        >
          <PasswordEditor
            onCancel={() =>
              setExpanded(false)
            }
          />
        </div>
      )}
    </section>
  );
}

type PasswordEditorProps = {
  onCancel: () => void;
};

function PasswordEditor({
  onCancel,
}: PasswordEditorProps) {
  const [state, formAction, pending] =
    useActionState(
      changePassword,
      initialState
    );

  const [showPasswords, setShowPasswords] =
    useState(false);

  const passwordType =
    showPasswords
      ? "text"
      : "password";

  return (
    <form
      action={formAction}
      className="max-w-2xl space-y-5"
    >
      <div>
        <h3 className="font-sans text-sm font-semibold text-foreground">
          Ändra lösenord
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Bekräfta ditt nuvarande lösenord
          och ange ett nytt.
        </p>
      </div>

      <fieldset
        disabled={pending}
        className="min-w-0 space-y-5"
      >
        <div>
          <Input
            name="currentPassword"
            label="Nuvarande lösenord"
            type={passwordType}
            autoComplete="current-password"
            maxLength={128}
            required
          />

          {state.errors?.currentPassword?.[0] && (
            <p className="mt-2 text-xs text-red-700">
              {state.errors.currentPassword[0]}
            </p>
          )}
        </div>

        <div>
          <Input
            name="newPassword"
            label="Nytt lösenord"
            type={passwordType}
            autoComplete="new-password"
            minLength={15}
            maxLength={72}
            required
          />

          <p className="mt-2 text-xs leading-relaxed text-muted">
            Använd minst 15 tecken, gärna
            en lång och unik lösenordsfras.
          </p>

          {state.errors?.newPassword?.[0] && (
            <p className="mt-2 text-xs text-red-700">
              {state.errors.newPassword[0]}
            </p>
          )}
        </div>

        <div>
          <Input
            name="confirmPassword"
            label="Bekräfta nytt lösenord"
            type={passwordType}
            autoComplete="new-password"
            minLength={15}
            maxLength={72}
            required
          />

          {state.errors?.confirmPassword?.[0] && (
            <p className="mt-2 text-xs text-red-700">
              {state.errors.confirmPassword[0]}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() =>
            setShowPasswords(
              (value) => !value
            )
          }
          aria-pressed={showPasswords}
          className="inline-flex items-center gap-2 text-xs font-medium text-primary hover:underline"
        >
          {showPasswords ? (
            <EyeOff
              size={16}
              aria-hidden="true"
            />
          ) : (
            <Eye
              size={16}
              aria-hidden="true"
            />
          )}

          {showPasswords
            ? "Dölj lösenord"
            : "Visa lösenord"}
        </button>

        <div className="border-t border-border pt-5">
          <div className="max-w-xs">
            <Input
              name="code"
              label="Verifieringskod"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              pattern="[0-9]{6}"
              maxLength={6}
              className="text-center tracking-[0.3em]"
              required
            />

            {state.errors?.code?.[0] && (
              <p className="mt-2 text-xs text-red-700">
                {state.errors.code[0]}
              </p>
            )}
          </div>

          <p className="mt-2 text-xs leading-relaxed text-muted">
            Ange en ny kod från din
            autentiseringsapp.
          </p>
        </div>
      </fieldset>

      <div className="rounded-button bg-background p-4">
        <p className="text-xs leading-relaxed text-muted">
          När lösenordet ändras avslutas dina
          tidigare sessioner. Du behöver
          logga in igen med ditt nya lösenord.
        </p>
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-button bg-red-50 p-4 text-sm text-red-700"
        >
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={onCancel}
        >
          Avbryt
        </Button>

        <Button
          type="submit"
          disabled={pending}
        >
          {pending ? (
            <>
              <LoaderCircle
                size={17}
                className="animate-spin"
                aria-hidden="true"
              />

              Sparar...
            </>
          ) : (
            <>
              <Save
                size={17}
                aria-hidden="true"
              />

              Spara lösenord
            </>
          )}
        </Button>
      </div>
    </form>
  );
}