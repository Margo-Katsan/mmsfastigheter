"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ShieldCheck,
  LoaderCircle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import { Input } from "@/components/ui/Input";
import {
  Button,
  buttonStyles,
} from "@/components/ui/Button";

import {
  beginTwoFactorSetup,
  confirmTwoFactorSetup,
} from "@/actions/auth";

export function TwoFactorSetup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [completed, setCompleted] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setPending(true);
    setError("");

    const formData = new FormData();

    formData.set("email", email);
    formData.set("password", password);

    try {
      if (!qrCode) {
        const result =
          await beginTwoFactorSetup(formData);

        if (result.error) {
          setError(result.error);
          return;
        }

        if (result.qrCode && result.secret) {
          setQrCode(result.qrCode);
          setSecret(result.secret);
        }

        return;
      }

      formData.set("code", code);

      const result =
        await confirmTwoFactorSetup(formData);

      if (result.error) {
        setError(result.error);
        return;
      }

      if (result.success) {
        setPassword("");
        setCode("");
        setSecret("");
        setQrCode("");
        setCompleted(true);
      }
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
          Tvåfaktorsautentisering aktiverad!
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          Ditt konto är nu skyddat med
          tvåfaktorsautentisering. Vänta tills en ny
          kod visas i appen innan du loggar in.
        </p>

        <Link
          href="/admin/login"
          className={buttonStyles({
            size: "lg",
            className: "mt-8 w-full",
          })}
        >
          Till inloggningen
          <ArrowRight size={18} />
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

      {!qrCode ? (
        <>
          <Input
            name="email"
            type="email"
            label="E-postadress"
            autoComplete="username"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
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
              setPassword(event.target.value)
            }
            disabled={pending}
            required
          />
        </>
      ) : (
        <>
          <p className="text-center text-sm leading-relaxed text-muted">
            Skanna QR-koden med Google Authenticator
            eller Microsoft Authenticator.
          </p>

          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrCode}
              alt="QR-kod för tvåfaktorsautentisering"
              width={220}
              height={220}
              className="rounded-card border border-border"
            />
          </div>

          <details className="rounded-button bg-background p-4">
            <summary className="cursor-pointer text-sm font-medium text-primary">
              Ange nyckeln manuellt
            </summary>

            <code className="mt-3 block break-all text-sm">
              {secret}
            </code>
          </details>

          <Input
            name="code"
            label="Verifieringskod"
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
          (Boolean(qrCode) && code.length !== 6)
        }
        className="w-full"
      >
        {pending ? (
          <LoaderCircle
            size={18}
            className="animate-spin"
            aria-hidden="true"
          />
        ) : qrCode ? (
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