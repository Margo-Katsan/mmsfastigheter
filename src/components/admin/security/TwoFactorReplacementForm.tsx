"use client";

import {
  useState,
  useTransition,
} from "react";

import Image from "next/image";

import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  KeyRound,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

import {
  beginTwoFactorReplacement,
  confirmTwoFactorReplacement,
  cancelTwoFactorReplacement,
} from "@/actions/two-factor";

import { logout } from "@/actions/auth";

type Props = {
  enabled: boolean;
};

type PendingSetup = {
  token: string;
  qrCode: string;
  secret: string;
  expiresAt: string;
};

type Method = "totp" | "recovery";

export function TwoFactorReplacementForm({
  enabled,
}: Props) {
  const [expanded, setExpanded] =
    useState(false);

  return (
    <section className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-button bg-primary/8 text-primary">
            <ShieldCheck
              size={22}
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <h2 className="font-sans text-base font-semibold text-foreground">
              Tvåfaktorsautentisering
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-muted">
              Ditt konto skyddas med en extra
              verifieringskod vid inloggning.
            </p>

            <p
              className={`mt-2 text-xs font-medium ${
                enabled
                  ? "text-primary"
                  : "text-amber-700"
              }`}
            >
              {enabled
                ? "Aktiverad"
                : "Inaktiverad"}
            </p>
          </div>
        </div>

        {enabled && !expanded && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setExpanded(true)}
          >
            Byt autentiseringsapp

            <ChevronDown
              size={16}
              aria-hidden="true"
            />
          </Button>
        )}
      </div>

      {expanded && (
        <div className="mt-6 border-t border-border pt-6">
          <ReplacementWizard
            onClose={() => setExpanded(false)}
          />
        </div>
      )}
    </section>
  );
}

function ReplacementWizard({
  onClose,
}: {
  onClose: () => void;
}) {
  const [method, setMethod] =
    useState<Method>("totp");

  const [setup, setSetup] =
    useState<PendingSetup | null>(null);

  const [codes, setCodes] =
    useState<string[]>([]);

  const [error, setError] =
    useState("");

  const [copied, setCopied] =
    useState(false);

  const [saved, setSaved] =
    useState(false);

  const [pending, startTransition] =
    useTransition();

  const step = codes.length > 0
    ? 3
    : setup
      ? 2
      : 1;

  function begin(formData: FormData) {
    setError("");

    startTransition(async () => {
      try {
        const result =
          await beginTwoFactorReplacement(
            formData
          );

        if (
          !result.success ||
          !result.token ||
          !result.qrCode ||
          !result.secret ||
          !result.expiresAt
        ) {
          setError(
            result.error ||
              "Bytet kunde inte påbörjas."
          );

          return;
        }

        setSetup({
          token: result.token,
          qrCode: result.qrCode,
          secret: result.secret,
          expiresAt: result.expiresAt,
        });
      } catch {
        setError(
          "Begäran kunde inte slutföras. Försök igen."
        );
      }
    });
  }

  function confirm(formData: FormData) {
    if (!setup) {
      return;
    }

    setError("");

    if (
      Date.parse(setup.expiresAt) <=
      Date.now()
    ) {
      setError(
        "Begäran har gått ut. Avbryt och börja om."
      );

      return;
    }

    formData.set("token", setup.token);

    startTransition(async () => {
      try {
        const result =
          await confirmTwoFactorReplacement(
            formData
          );

        if (
          !result.success ||
          !result.codes?.length
        ) {
          setError(
            result.error ||
              "Bytet kunde inte slutföras."
          );

          return;
        }

        setCodes(result.codes);
        setSetup(null);
      } catch {
        setError(
          "Svaret kunde inte hämtas. Kontrollera vilken autentiseringsapp som fungerar innan du börjar om."
        );
      }
    });
  }

  function cancel() {
    if (!setup) {
      onClose();
      return;
    }

    setError("");

    startTransition(async () => {
      try {
        const result =
          await cancelTwoFactorReplacement(
            setup.token
          );

        if (!result.success) {
          setError(
            result.error ||
              "Bytet kunde inte avbrytas."
          );

          return;
        }

        setSetup(null);
        window.location.reload();
      } catch {
        setError(
          "Begäran kunde inte slutföras."
        );
      }
    });
  }

  async function copyCodes() {
    try {
      await navigator.clipboard.writeText(
        codes.join("\n")
      );

      setCopied(true);
      setError("");
    } catch {
      setError(
        "Koderna kunde inte kopieras. Kopiera dem manuellt."
      );
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Progress */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((number) => (
            <div
              key={number}
              className={`h-1 rounded-full ${
                step >= number
                  ? "bg-primary"
                  : "bg-border"
              }`}
            />
          ))}
        </div>

        <p className="text-xs text-muted">
          Steg {step} av 3
        </p>
      </div>

      {/* Step 1: Verify identity */}
      {step === 1 && (
        <form
          action={begin}
          className="space-y-5"
        >
          <div>
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Bekräfta din identitet
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-muted">
              Använd ditt lösenord och din
              nuvarande autentiseringsapp
              eller en återställningskod.
            </p>
          </div>

          <input
            type="hidden"
            name="method"
            value={method}
          />

          <div
            role="group"
            aria-label="Verifieringsmetod"
            className="grid grid-cols-2 gap-1 rounded-button border border-border bg-background p-1"
          >
            <button
              type="button"
              disabled={pending}
              aria-pressed={method === "totp"}
              onClick={() => {
                setMethod("totp");
                setError("");
              }}
              className={`rounded-button px-3 py-3 text-xs font-medium transition-colors ${
                method === "totp"
                  ? "bg-primary text-white"
                  : "text-muted hover:text-primary"
              }`}
            >
              Autentiseringsapp
            </button>

            <button
              type="button"
              disabled={pending}
              aria-pressed={
                method === "recovery"
              }
              onClick={() => {
                setMethod("recovery");
                setError("");
              }}
              className={`rounded-button px-3 py-3 text-xs font-medium transition-colors ${
                method === "recovery"
                  ? "bg-primary text-white"
                  : "text-muted hover:text-primary"
              }`}
            >
              Återställningskod
            </button>
          </div>

          <fieldset
            disabled={pending}
            className="space-y-5"
          >
            <Input
              name="password"
              label="Nuvarande lösenord"
              type="password"
              autoComplete="current-password"
              maxLength={128}
              required
            />

            {method === "totp" ? (
              <Input
                key="totp"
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
            ) : (
              <Input
                key="recovery"
                name="code"
                label="Återställningskod"
                type="password"
                autoComplete="off"
                spellCheck={false}
                maxLength={128}
                placeholder="Ange en oanvänd kod"
                required
              />
            )}
          </fieldset>

          {method === "recovery" && (
            <p className="text-xs leading-relaxed text-muted">
              Återställningskoden förbrukas
              när bytet påbörjas, även om
              du senare avbryter.
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={cancel}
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
                <ArrowRight
                  size={17}
                  aria-hidden="true"
                />
              )}

              {pending
                ? "Verifierar..."
                : "Fortsätt"}
            </Button>
          </div>
        </form>
      )}

      {/* Step 2: Connect the new app */}
      {step === 2 && setup && (
        <form
          action={confirm}
          className="space-y-5"
        >
          <div>
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Anslut din nya autentiseringsapp
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-muted">
              Öppna din autentiseringsapp
              och skanna QR-koden nedan.
              Ange sedan den nya
              sexsiffriga koden.
            </p>
          </div>

          <div className="flex justify-center rounded-card border border-border bg-background p-5">
            <Image
              src={setup.qrCode}
              alt="QR-kod för den nya autentiseringsappen"
              width={256}
              height={256}
              unoptimized
              className="h-auto w-full max-w-[220px] rounded-button"
            />
          </div>

          <details className="rounded-button border border-border bg-background p-4">
            <summary className="cursor-pointer text-xs font-medium text-primary">
              Kan du inte skanna QR-koden?
            </summary>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              Ange följande hemliga nyckel
              manuellt i autentiseringsappen.
              Dela den aldrig med någon.
            </p>

            <code className="mt-3 block break-all rounded-button bg-surface p-3 font-mono text-sm text-foreground">
              {setup.secret}
            </code>
          </details>

          <fieldset disabled={pending}>
            <Input
              name="code"
              label="Ny verifieringskod"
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

          <div className="flex items-start gap-3 rounded-button bg-amber-50 p-4 text-amber-900">
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <div className="space-y-2 text-xs leading-relaxed">
              <p>
                Din gamla autentiseringsapp
                fungerar tills bytet har
                slutförts.
              </p>

              <p>
                Begäran gäller i 10 minuter.
                Tidigare återställningskoder
                blir ogiltiga när du
                bekräftar bytet.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={cancel}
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
                <ShieldCheck
                  size={17}
                  aria-hidden="true"
                />
              )}

              {pending
                ? "Bekräftar..."
                : "Bekräfta byte"}
            </Button>
          </div>
        </form>
      )}

      {/* Step 3: Save new recovery codes */}
      {step === 3 && (
        <div className="space-y-5">
          <div
            role="status"
            className="flex items-start gap-3 rounded-button bg-green-50 p-4 text-green-800"
          >
            <CheckCircle2
              size={21}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <div>
              <p className="text-sm font-semibold">
                Autentiseringsappen har bytts.
              </p>

              <p className="mt-1 text-xs leading-relaxed">
                Din tidigare app och dina gamla
                återställningskoder är inte
                längre giltiga.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <KeyRound
              size={20}
              className="mt-0.5 shrink-0 text-primary"
              aria-hidden="true"
            />

            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Nya återställningskoder
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-muted">
                Spara koderna på en säker plats.
                De visas endast nu.
              </p>
            </div>
          </div>

          <div className="grid gap-2 rounded-card border border-border bg-background p-3 sm:grid-cols-2">
            {codes.map((code, index) => (
              <div
                key={code}
                className="flex min-w-0 items-start gap-2 rounded-button bg-surface p-3"
              >
                <span className="shrink-0 text-xs tabular-nums text-muted">
                  {String(index + 1).padStart(
                    2,
                    "0"
                  )}
                </span>

                <code className="min-w-0 break-all font-mono text-xs leading-relaxed text-foreground">
                  {code}
                </code>
              </div>
            ))}
          </div>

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

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={saved}
              onChange={(event) =>
                setSaved(event.target.checked)
              }
              className="mt-0.5 size-4 shrink-0 accent-primary"
            />

            <span className="text-sm leading-relaxed text-foreground">
              Jag har sparat mina nya
              återställningskoder på en
              säker plats.
            </span>
          </label>

          <p className="text-xs leading-relaxed text-muted">
            Du behöver nu logga in igen
            med din nya autentiseringsapp.
          </p>

          <form
            action={logout}
            className="flex justify-end"
          >
            <Button
              type="submit"
              disabled={!saved}
            >
              Klar, logga in igen

              <ArrowRight
                size={17}
                aria-hidden="true"
              />
            </Button>
          </form>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-button bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}