import { Suspense } from "react";

import type { Metadata } from "next";

import Link from "next/link";

import {
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import { Logo } from "@/components/layout/Logo";

import {
  LoginForm,
} from "@/components/admin/auth/LoginForm";

export const metadata: Metadata = {
  title: "Logga in",

  robots: {
    index: false,
    follow: false,
  },
};

type AdminLoginPageProps = {
  searchParams: Promise<{
    passwordChanged?: string;
  }>;
};

async function PasswordChangedNotice({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;

  if (params.passwordChanged !== "1") {
    return null;
  }

  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-button border border-green-200 bg-green-50 p-4 text-green-800"
    >
      <CheckCircle2
        size={20}
        className="mt-0.5 shrink-0"
        aria-hidden="true"
      />

      <div>
        <p className="text-sm font-semibold">
          Lösenord ändrat
        </p>

        <p className="mt-1 text-xs leading-relaxed">
          Logga in med ditt nya lösenord.
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-primary-dark px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-card bg-surface p-8 shadow-elevated sm:p-10">
          <div className="text-center">
            <Logo />

            <div className="mx-auto mt-5 h-px w-12 bg-accent" />

            <h1 className="mt-8 font-display text-3xl text-foreground">
              Välkommen tillbaka.
            </h1>

            <p className="mt-3 text-sm text-muted">
              Logga in för att hantera webbplatsen.
            </p>
          </div>

          <div className="mt-8">
            <Suspense fallback={null}>
              <PasswordChangedNotice
                searchParams={searchParams}
              />
            </Suspense>

            <LoginForm />
          </div>

          <div className="mt-8 border-t border-border pt-6">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 text-sm text-muted hover:text-primary"
            >
              <ArrowLeft
                size={16}
                aria-hidden="true"
              />

              Tillbaka till webbplatsen
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-white/70">
          MMS Fastigheter · Administration
        </p>
      </div>
    </main>
  );
}