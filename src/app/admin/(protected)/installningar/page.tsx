import { Suspense } from "react";

import type { Metadata } from "next";

import { AlertCircle } from "lucide-react";

import {
  getSiteSettings,
  getProjectContactOptions,
} from "@/lib/admin/site-settings";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  SiteSettingsForm,
} from "@/components/admin/settings/SiteSettingsForm";

export const metadata: Metadata = {
  title: "Webbplatsinställningar",
};

async function SiteSettingsContent() {
  const settings = await getSiteSettings();

  const projectContactOptions = settings
    ? await getProjectContactOptions(
        settings.projectContactId
      )
    : [];

  return (
    <div className="space-y-8">

      <AdminPageHeading
        eyebrow="Administration / Inställningar"
        title="Webbplatsinställningar"
        description="Hantera företagets information och webbplatsens innehåll."
      />

      {settings ? (
        <SiteSettingsForm
          settings={settings}
          projectContactOptions={projectContactOptions}
        />
      ) : (
        <section className="rounded-card border border-border bg-surface p-8 shadow-card">

          <AlertCircle
            size={32}
            className="text-amber-600"
            aria-hidden="true"
          />

          <h2 className="mt-4 font-display text-2xl">
            Inställningar saknas
          </h2>

          <p className="mt-3 text-sm text-muted">
            Webbplatsens inställningar kunde
            inte hittas i databasen.
            Kontakta systemadministratören.
          </p>

        </section>
      )}

    </div>
  );
}

function SiteSettingsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar webbplatsinställningar"
      className="motion-safe:animate-pulse space-y-8"
    >

      <div className="space-y-3">
        <div className="h-4 w-48 rounded bg-border" />

        <div className="h-10 w-72 max-w-full rounded bg-border" />

        <div className="h-4 w-96 max-w-full rounded bg-border" />
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">

        <div className="space-y-6">

          <div className="h-80 rounded-card border border-border bg-surface" />

          <div className="h-72 rounded-card border border-border bg-surface" />

          <div className="h-96 rounded-card border border-border bg-surface" />

        </div>

        <div className="space-y-6">

          <div className="h-80 rounded-card bg-primary/10" />

          <div className="h-40 rounded-card border border-border bg-surface" />

        </div>

      </div>

    </div>
  );
}

export default function SiteSettingsPage() {
  return (
    <Suspense
      fallback={<SiteSettingsSkeleton />}
    >
      <SiteSettingsContent />
    </Suspense>
  );
}