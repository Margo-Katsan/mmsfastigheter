import type { Metadata } from "next";
import Link from "next/link";

import { ArrowLeft } from "lucide-react";

import { Logo } from "@/components/layout/Logo";
import { LoginForm } from "@/components/admin/auth/LoginForm";

export const metadata: Metadata = {
  title: "Logga in",

  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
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
            <LoginForm />
          </div>

          <div className="mt-8 border-t border-border pt-6">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 text-sm text-muted hover:text-primary"
            >
              <ArrowLeft size={16} />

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