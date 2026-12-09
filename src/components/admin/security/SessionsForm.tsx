"use client";

import {
  useActionState,
  useState,
} from "react";

import {
  ChevronDown,
  LoaderCircle,
  LogOut,
  Monitor,
} from "lucide-react";

import {
  Button,
} from "@/components/ui/Button";

import {
  Input,
} from "@/components/ui/Input";

import {
  revokeAllSessions,
} from "@/actions/sessions";

export function SessionsForm() {
  const [expanded, setExpanded] =
    useState(false);

  return (
    <section className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-button bg-primary/8 text-primary">
            <Monitor
              size={22}
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <h2 className="font-sans text-base font-semibold text-foreground">
              Sessioner
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-muted">
              Avsluta alla aktiva inloggningar
              på dina enheter.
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
          >
            Logga ut överallt

            <ChevronDown
              size={16}
              aria-hidden="true"
            />
          </Button>
        )}
      </div>

      {expanded && (
        <div className="mt-6 border-t border-border pt-6">
          <SessionEditor
            onCancel={() =>
              setExpanded(false)
            }
          />
        </div>
      )}
    </section>
  );
}

function SessionEditor({
  onCancel,
}: {
  onCancel: () => void;
}) {
  const [state, formAction, pending] =
    useActionState(
      revokeAllSessions,
      {}
    );

  return (
    <form
      action={formAction}
      className="max-w-2xl space-y-5"
    >
      <div>
        <h3 className="font-sans text-sm font-semibold text-foreground">
          Logga ut från alla enheter
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Bekräfta din identitet för att
          avsluta alla aktiva sessioner,
          inklusive den här.
        </p>
      </div>

      <fieldset
        disabled={pending}
        className="grid gap-5 sm:grid-cols-2"
      >
        <Input
          name="password"
          label="Nuvarande lösenord"
          type="password"
          autoComplete="current-password"
          maxLength={128}
          required
        />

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
      </fieldset>

      <p className="rounded-button bg-background p-4 text-xs leading-relaxed text-muted">
        Du behöver logga in igen.
        Ditt lösenord, din autentiseringsapp
        och dina återställningskoder
        påverkas inte.
      </p>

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
            <LoaderCircle
              size={17}
              className="animate-spin"
              aria-hidden="true"
            />
          ) : (
            <LogOut
              size={17}
              aria-hidden="true"
            />
          )}

          {pending
            ? "Avslutar..."
            : "Logga ut överallt"}
        </Button>
      </div>
    </form>
  );
}