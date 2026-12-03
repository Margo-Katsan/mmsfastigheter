import type { Metadata } from "next";

import { Logo } from "@/components/layout/Logo";
import { TwoFactorSetup } from "@/components/admin/auth/TwoFactorSetup";

export const metadata: Metadata = {
  title: "Aktivera 2FA",

  robots: {
    index: false,
    follow: false,
  },
};

export default function TwoFactorSetupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-primary-dark px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-card bg-surface p-8 shadow-elevated sm:p-10">
          <div className="mb-8 text-center">
            <Logo />

            <div className="mx-auto mt-5 h-px w-12 bg-accent" />
          </div>

          <TwoFactorSetup />
        </div>

        <p className="mt-6 text-center text-xs text-white/70">
          MMS Fastigheter · Administration
        </p>
      </div>
    </main>
  );
}