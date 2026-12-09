"use client";

import {
  useActionState,
  useState,
} from "react";

import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

import {
  regenerateRecoveryCodes,
} from "@/actions/security";

import type {
  RecoveryCodesActionState,
} from "@/types/security";

type RecoveryCodesFormProps = {
  unusedCount: number;
};

const initialState: RecoveryCodesActionState = {};

export function RecoveryCodesForm({
  unusedCount,
}: RecoveryCodesFormProps) {
  const [expanded, setExpanded] =
    useState(false);

  return (
    <section className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-button bg-primary/8 text-primary">
            <KeyRound
              size={22}
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <h2 className="font-sans text-base font-semibold text-foreground">
              Återställningskoder
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-muted">
              Reservåtkomst om du förlorar
              tillgången till din autentiseringsapp.
            </p>

            {unusedCount === 0 ? (
              <p className="mt-2 text-xs font-medium text-amber-700">
                Inga oanvända återställningskoder
              </p>
            ) : (
              <p className="mt-2 text-xs font-medium text-primary">
                {unusedCount} oanvända
                återställningskoder
              </p>
            )}
          </div>
        </div>

        {!expanded && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={false}
            aria-controls="recovery-code-form"
            onClick={() => setExpanded(true)}
          >
            {unusedCount === 0
              ? "Generera koder"
              : "Hantera koder"}

            <ChevronDown
              size={16}
              aria-hidden="true"
            />
          </Button>
        )}
      </div>

      {expanded && (
        <div
          id="recovery-code-form"
          className="mt-6 border-t border-border pt-6"
        >
          <RecoveryCodeGenerator
            onCancel={() => setExpanded(false)}
          />
        </div>
      )}
    </section>
  );
}

type RecoveryCodeGeneratorProps = {
  onCancel: () => void;
};

function RecoveryCodeGenerator({
  onCancel,
}: RecoveryCodeGeneratorProps) {
  const [state, formAction, pending] =
    useActionState(
      regenerateRecoveryCodes,
      initialState
    );

  const [showPassword, setShowPassword] =
    useState(false);

  const [confirmed, setConfirmed] =
    useState(false);

  const [copied, setCopied] =
    useState(false);

  const [copyError, setCopyError] =
    useState(false);

  const codes =
    state.success
      ? state.codes ?? []
      : [];

  const hasGeneratedCodes =
    codes.length > 0;

  async function copyCodes() {
    try {
      await navigator.clipboard.writeText(
        codes.join("\n")
      );

      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }

  function downloadCodes() {
    const content = [
      "MMS Fastigheter",
      "Återställningskoder",
      "",
      ...codes,
      "",
      "Förvara koderna på en säker plats.",
      "Varje kod kan endast användas en gång.",
      "Använd koden tillsammans med ditt lösenord.",
      "Dela aldrig dina återställningskoder.",
    ].join("\n");

    const blob = new Blob(
      [content],
      {
        type: "text/plain;charset=utf-8",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      "mms-fastigheter-aterstallningskoder.txt";

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  if (hasGeneratedCodes) {
    return (
      <div className="space-y-5">
        <div
          role="status"
          className="flex items-start gap-3 rounded-button bg-green-50 p-4 text-green-800"
        >
          <CheckCircle2
            size={20}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />

          <div>
            <p className="text-sm font-semibold">
              Nya återställningskoder
            </p>

            <p className="mt-1 text-xs leading-relaxed">
              Tidigare koder är inte längre
              giltiga.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-button border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <AlertTriangle
            size={19}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />

          <p className="text-xs leading-relaxed">
            Spara koderna på en säker plats.
            De visas endast nu och kan inte
            hämtas igen.
          </p>
        </div>

        <div className="grid gap-2 rounded-card border border-border bg-background p-4 sm:grid-cols-2">
          {codes.map((code, index) => (
            <div
              key={code}
              className="flex min-w-0 items-start gap-3 rounded-button bg-surface p-3"
            >
              <span className="shrink-0 text-xs tabular-nums text-muted">
                {String(index + 1).padStart(
                  2,
                  "0"
                )}
              </span>

              <code className="min-w-0 break-all font-mono text-xs font-medium leading-relaxed text-foreground">
                {code}
              </code>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copyCodes}
          >
            {copied ? (
              <Check
                size={16}
                aria-hidden="true"
              />
            ) : (
              <Copy
                size={16}
                aria-hidden="true"
              />
            )}

            {copied
              ? "Kopierade"
              : "Kopiera koder"}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={downloadCodes}
          >
            <Download
              size={16}
              aria-hidden="true"
            />

            Ladda ner
          </Button>
        </div>

        {copyError && (
          <p
            role="alert"
            className="text-xs text-red-700"
          >
            Koderna kunde inte kopieras.
            Använd nedladdningsfunktionen
            istället.
          </p>
        )}

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) =>
              setConfirmed(
                event.target.checked
              )
            }
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />

          <span className="text-sm text-foreground">
            Jag har sparat mina koder
            på en säker plats.
          </span>
        </label>

        <div className="flex justify-end">
          <Button
            type="button"
            disabled={!confirmed}
            onClick={() => {
              window.location.reload();
            }}
          >
            <Check
              size={17}
              aria-hidden="true"
            />

            Klar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="max-w-2xl space-y-5"
    >
      <div>
        <h3 className="font-sans text-sm font-semibold text-foreground">
          Generera nya koder
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Bekräfta din identitet med ditt
          lösenord och en ny kod från din
          autentiseringsapp.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <div className="relative">
            <Input
              name="password"
              label="Nuvarande lösenord"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              autoComplete="current-password"
              className="pr-12"
              maxLength={128}
              required
            />

            <button
              type="button"
              disabled={pending}
              aria-pressed={showPassword}
              aria-label={
                showPassword
                  ? "Dölj lösenord"
                  : "Visa lösenord"
              }
              onClick={() =>
                setShowPassword(
                  (value) => !value
                )
              }
              className="absolute right-4 top-[38px] text-muted transition-colors hover:text-primary"
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          {state.errors?.password?.[0] && (
            <p className="mt-2 text-xs text-red-700">
              {state.errors.password[0]}
            </p>
          )}
        </div>

        <div>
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
      </div>

      <div className="flex items-start gap-2 text-xs leading-relaxed text-muted">
        <AlertTriangle
          size={16}
          className="shrink-0 text-accent-dark"
          aria-hidden="true"
        />

        Tidigare återställningskoder blir
        ogiltiga när du genererar nya.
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

              Genererar...
            </>
          ) : (
            <>
              <RefreshCw
                size={17}
                aria-hidden="true"
              />

              Generera koder
            </>
          )}
        </Button>
      </div>
    </form>
  );
}