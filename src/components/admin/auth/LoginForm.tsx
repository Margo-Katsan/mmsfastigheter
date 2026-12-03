"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

import { login } from "@/actions/auth";

export function LoginForm() {
  const [state, formAction, pending] =
    useActionState(login, {});

  const [showPassword, setShowPassword] =
    useState(false);

  return (
    <form
      action={formAction}
      className="space-y-6"
    >
      <Input
        name="email"
        label="E-postadress"
        type="email"
        autoComplete="username"
        placeholder="namn@exempel.se"
        required
      />

      <div className="relative">
        <Input
          name="password"
          label="Lösenord"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          className="pr-12"
          required
        />

        <button
          type="button"
          onClick={() =>
            setShowPassword((value) => !value)
          }
          aria-label={
            showPassword
              ? "Dölj lösenord"
              : "Visa lösenord"
          }
          className="absolute right-4 top-[38px] text-muted hover:text-primary"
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
          <ShieldCheck size={19} />
          Tvåfaktorsautentisering
        </div>

        <Input
          name="code"
          label="Verifieringskod"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          pattern="[0-9]{6}"
          maxLength={6}
          className="text-center text-2xl tracking-[0.35em]"
          required
        />

        <p className="mt-3 text-xs leading-relaxed text-muted">
          Ange den sexsiffriga koden från din
          autentiseringsapp.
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
            />
            Loggar in...
          </>
        ) : (
          <>
            Logga in
            <ArrowRight size={18} />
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