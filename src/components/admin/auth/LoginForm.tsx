"use client";

import {
  useActionState,
  useState,
} from "react";

import Link from "next/link";

import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import {
  Input,
} from "@/components/ui/Input";

import {
  Button,
} from "@/components/ui/Button";

import {
  login,
} from "@/actions/auth";

type LoginMethod = "totp" | "recovery";

export function LoginForm() {
  const [state, formAction, pending] =
    useActionState(login, {});

  const [showPassword, setShowPassword] =
    useState(false);

  const [method, setMethod] =
    useState<LoginMethod>("totp");

  const [code, setCode] =
    useState("");

  const [showRecoveryCode, setShowRecoveryCode] =
    useState(false);

  const isRecovery =
    method === "recovery";

  function changeMethod(
    nextMethod: LoginMethod
  ) {
    if (nextMethod === method) {
      return;
    }

    setMethod(nextMethod);

    setCode("");

    setShowRecoveryCode(false);
  }

  return (
    <form
      action={formAction}
      className="space-y-6"
    >
      <input
        type="hidden"
        name="method"
        value={method}
      />

      <Input
        name="email"
        label="E-postadress"
        type="email"
        autoComplete="username"
        placeholder="namn@exempel.se"
        maxLength={254}
        required
      />

      <div className="relative">
        <Input
          name="password"
          label="Lösenord"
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
          onClick={() =>
            setShowPassword(
              (value) => !value
            )
          }
          aria-label={
            showPassword
              ? "Dölj lösenord"
              : "Visa lösenord"
          }
          aria-pressed={showPassword}
          className="absolute right-4 top-[38px] text-muted transition-colors hover:text-primary"
        >
          {showPassword ? (
            <EyeOff size={19} />
          ) : (
            <Eye size={19} />
          )}
        </button>
      </div>

      <div className="border-t border-border pt-6">
        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-primary">
          <ShieldCheck
            size={19}
            aria-hidden="true"
          />

          Tvåfaktorsautentisering
        </div>

        <div
          role="group"
          aria-label="Verifieringsmetod"
          className="mb-5 grid grid-cols-2 gap-1 rounded-button border border-border bg-background p-1"
        >
          <button
            type="button"
            disabled={pending}
            aria-pressed={!isRecovery}
            onClick={() =>
              changeMethod("totp")
            }
            className={`flex min-h-11 items-center justify-center gap-2 rounded-button px-2 py-3 text-xs font-medium transition-colors ${
              !isRecovery
                ? "bg-primary text-white"
                : "text-muted hover:bg-surface hover:text-primary"
            }`}
          >
            <Smartphone
              size={16}
              aria-hidden="true"
              className="shrink-0"
            />

            Autentiseringsapp
          </button>

          <button
            type="button"
            disabled={pending}
            aria-pressed={isRecovery}
            onClick={() =>
              changeMethod("recovery")
            }
            className={`flex min-h-11 items-center justify-center gap-2 rounded-button px-2 py-3 text-xs font-medium transition-colors ${
              isRecovery
                ? "bg-primary text-white"
                : "text-muted hover:bg-surface hover:text-primary"
            }`}
          >
            <KeyRound
              size={16}
              aria-hidden="true"
              className="shrink-0"
            />

            Återställningskod
          </button>
        </div>

        {isRecovery ? (
          <>
            <div className="relative">
              <Input
                name="code"
                label="Återställningskod"
                type={
                  showRecoveryCode
                    ? "text"
                    : "password"
                }
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="Ange din återställningskod"
                value={code}
                onChange={(event) =>
                  setCode(
                    event.target.value.toUpperCase()
                  )
                }
                maxLength={128}
                className="pr-12 font-mono text-sm"
                required
              />

              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  setShowRecoveryCode(
                    (value) => !value
                  )
                }
                aria-label={
                  showRecoveryCode
                    ? "Dölj återställningskod"
                    : "Visa återställningskod"
                }
                aria-pressed={
                  showRecoveryCode
                }
                className="absolute right-4 top-[38px] text-muted transition-colors hover:text-primary"
              >
                {showRecoveryCode ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              Ange en av dina oanvända
              återställningskoder. Varje kod
              kan endast användas en gång.
            </p>

            <div className="mt-4 flex items-start gap-3 rounded-button border border-accent/30 bg-accent/5 p-3">
              <KeyRound
                size={17}
                className="mt-0.5 shrink-0 text-accent-dark"
                aria-hidden="true"
              />

              <p className="text-xs leading-relaxed text-muted">
                En återställningskod ersätter
                koden från autentiseringsappen.
                Du behöver fortfarande ange
                ditt lösenord.
              </p>
            </div>
          </>
        ) : (
          <>
            <Input
              name="code"
              label="Verifieringskod"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(event) =>
                setCode(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 6)
                )
              }
              className="text-center text-2xl tracking-[0.35em]"
              required
            />

            <p className="mt-3 text-xs leading-relaxed text-muted">
              Ange den sexsiffriga koden
              från din autentiseringsapp.
            </p>
          </>
        )}
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-button bg-red-50 p-4 text-sm text-red-700"
        >
          {state.error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="w-full"
      >
        {pending ? (
          <>
            <LoaderCircle
              size={18}
              className="animate-spin"
              aria-hidden="true"
            />

            Loggar in...
          </>
        ) : (
          <>
            Logga in

            <ArrowRight
              size={18}
              aria-hidden="true"
            />
          </>
        )}
      </Button>

      <div className="text-center">
        <Link
          href="/admin/setup-2fa"
          className="text-sm font-medium text-primary hover:underline"
        >
          Första gången? Aktivera 2FA
        </Link>
      </div>
    </form>
  );
}