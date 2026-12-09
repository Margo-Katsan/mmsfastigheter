import { Suspense } from "react";

import type { Metadata } from "next";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  RecoveryCodesForm,
} from "@/components/admin/security/RecoveryCodesForm";

import {
  ChangePasswordForm,
} from "@/components/admin/security/ChangePasswordForm";

import {
  TwoFactorReplacementForm,
} from "@/components/admin/security/TwoFactorReplacementForm";

import {
  SessionsForm,
} from "@/components/admin/security/SessionsForm";

import {
  getSecurityData,
} from "@/lib/admin/security";

export const metadata: Metadata = {
  title: "Säkerhet",

  robots: {
    index: false,
    follow: false,
  },
};

async function SecurityContent() {
  const {
    user,
    recoveryCodes,
  } = await getSecurityData();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <AdminPageHeading
        eyebrow="Administration · Konto"
        title="Säkerhet"
        description="Hantera säkerheten för ditt konto."
      />

      <div className="space-y-5">
        <TwoFactorReplacementForm
          enabled={user.twoFactorEnabled}
        />

        <RecoveryCodesForm
          unusedCount={
            recoveryCodes.unused
          }
        />

        <ChangePasswordForm />

        <SessionsForm />

        <div className="px-1 pt-2">
          <p className="break-all text-xs leading-relaxed text-muted">
            Inloggad som {user.email}
          </p>
        </div>
      </div>
    </div>
  );
}

function SecuritySkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar säkerhetsinställningar"
      className="mx-auto w-full max-w-4xl space-y-5 motion-safe:animate-pulse"
    >
      <div className="mb-8 space-y-4">
        <div className="h-3 w-40 rounded bg-border" />

        <div className="h-10 w-48 rounded bg-border" />

        <div className="h-4 w-72 max-w-full rounded bg-border" />
      </div>

      {Array.from({ length: 4 }).map(
        (_, index) => (
          <div
            key={index}
            className="h-28 rounded-card border border-border bg-surface"
          />
        )
      )}
    </div>
  );
}

export default function SecurityPage() {
  return (
    <Suspense fallback={<SecuritySkeleton />}>
      <SecurityContent />
    </Suspense>
  );
}