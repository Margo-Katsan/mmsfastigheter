"use client";

import { useState } from "react";

import Link from "next/link";
import Image from "next/image";

import {
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import {
  Input,
} from "@/components/ui/Input";

import {
  Button,
  buttonStyles,
} from "@/components/ui/Button";

import {
  beginTwoFactorSetup,
  confirmTwoFactorSetup,
} from "@/actions/auth";

type PendingSetup = {
  qrCode: string;
  secret: string;
  token: string;
  expiresAt: string;
};

export function TwoFactorSetup() {
  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [enrollmentCode, setEnrollmentCode] =
    useState("");

  const [setup, setSetup] =
    useState<PendingSetup | null>(null);

  const [code, setCode] =
    useState("");

  const [error, setError] =
    useState("");

  const [pending, setPending] =
    useState(false);

  const [completed, setCompleted] =
    useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (pending) {
      return;
    }

    setPending(true);
    setError("");

    const formData = new FormData();

    formData.set("email", email);
    formData.set("password", password);

    try {
      if (!setup) {
        formData.set(
          "enrollmentCode",
          enrollmentCode
        );

        const result =
          await beginTwoFactorSetup(
            formData
          );

        if (
          !result.success ||
          !result.qrCode ||
          !result.secret ||
          !result.token ||
          !result.expiresAt
        ) {
          setError(
            result.error ||
              "Aktiveringen kunde inte påbörjas."
          );

          return;
        }

        setSetup({
          qrCode: result.qrCode,
          secret: result.secret,
          token: result.token,
          expiresAt: result.expiresAt,
        });

        setEnrollmentCode("");

        return;
      }

      if (
        Date.parse(setup.expiresAt) <=
        Date.now()
      ) {
        setError(
          "Aktiveringen har gått ut. Kontakta administratören för en ny aktiveringskod."
        );

        return;
      }

      formData.set(
        "token",
        setup.token
      );

      formData.set(
        "code",
        code
      );

      const result =
        await confirmTwoFactorSetup(
          formData
        );

      if (!result.success) {
        setError(
          result.error ||
            "Aktiveringen kunde inte slutföras."
        );

        return;
      }

      setPassword("");
      setEnrollmentCode("");
      setCode("");
      setSetup(null);
      setCompleted(true);
    } catch {
      setError(
        "Ett fel har uppstått. Försök igen."
      );
    } finally {
      setPending(false);
    }
  }

  if (completed) {
    return (
      <div className="text-center">
        <CheckCircle2
          size={56}
          className="mx-auto text-primary"
          aria-hidden="true"
        />

        <h2 className="mt-6 font-display text-3xl text-foreground">
          Tvåfaktorsautentisering
          aktiverad!
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          Ditt konto är nu skyddat med
          tvåfaktorsautentisering.
          Vänta tills en ny kod visas
          i appen innan du loggar in.
        </p>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          När du har loggat in,
          gå till Säkerhet och skapa
          dina återställningskoder.
        </p>

        <Link
          href="/admin/login"
          className={buttonStyles({
            size: "lg",
            className: "mt-8 w-full",
          })}
        >
          Till inloggningen

          <ArrowRight
            size={18}
            aria-hidden="true"
          />
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="text-center">
        <ShieldCheck
          size={44}
          className="mx-auto text-primary"
          aria-hidden="true"
        />

        <h1 className="mt-5 font-display text-3xl text-foreground">
          Aktivera 2FA
        </h1>

        <p className="mt-3 text-sm text-muted">
          Skydda ditt administratörskonto.
        </p>
      </div>

      {!setup ? (
        <>
          <Input
            name="email"
            type="email"
            label="E-postadress"
            autoComplete="username"
            value={email}
            onChange={(event) =>
              setEmail(
                event.target.value
              )
            }
            maxLength={254}
            disabled={pending}
            required
          />

          <Input
            name="password"
            type="password"
            label="Lösenord"
            autoComplete="current-password"
            value={password}
            onChange={(event) =>
              setPassword(
                event.target.value
              )
            }
            maxLength={128}
            disabled={pending}
            required
          />

          <div>
            <Input
              name="enrollmentCode"
              type="password"
              label="Aktiveringskod"
              autoComplete="off"
              spellCheck={false}
              value={enrollmentCode}
              onChange={(event) =>
                setEnrollmentCode(
                  event.target.value
                )
              }
              placeholder="Ange din aktiveringskod"
              maxLength={128}
              disabled={pending}
              required
            />

            <p className="mt-2 text-xs leading-relaxed text-muted">
              Använd aktiveringskoden
              som du fick när ditt konto
              skapades.
            </p>
          </div>
        </>
      ) : (
        <>
          <p className="text-center text-sm leading-relaxed text-muted">
            Skanna QR-koden med Google
            Authenticator eller Microsoft
            Authenticator.
          </p>

          <div className="flex justify-center">
            <Image
              src={setup.qrCode}
              alt="QR-kod för tvåfaktorsautentisering"
              width={220}
              height={220}
              unoptimized
              className="rounded-card border border-border"
            />
          </div>

          <details className="rounded-button bg-background p-4">
            <summary className="cursor-pointer text-sm font-medium text-primary">
              Ange nyckeln manuellt
            </summary>

            <code className="mt-3 block break-all font-mono text-sm">
              {setup.secret}
            </code>
          </details>

          <Input
            name="code"
            label="Verifieringskod"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            value={code}
            onChange={(event) =>
              setCode(
                event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 6)
              )
            }
            pattern="[0-9]{6}"
            maxLength={6}
            className="text-center text-2xl tracking-[0.35em]"
            disabled={pending}
            required
          />

          <p className="text-xs leading-relaxed text-muted">
            Slutför aktiveringen inom
            10 minuter. Om du lämnar sidan
            kan du behöva en ny
            aktiveringskod.
          </p>
        </>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-button bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={
          pending ||
          (
            Boolean(setup) &&
            code.length !== 6
          )
        }
        className="w-full"
      >
        {pending ? (
          <LoaderCircle
            size={18}
            className="animate-spin"
            aria-hidden="true"
          />
        ) : setup ? (
          "Aktivera tvåfaktorsautentisering"
        ) : (
          "Fortsätt"
        )}
      </Button>

      <Link
        href="/admin/login"
        className="block text-center text-sm text-primary hover:underline"
      >
        Tillbaka till inloggningen
      </Link>
    </form>
  );
}