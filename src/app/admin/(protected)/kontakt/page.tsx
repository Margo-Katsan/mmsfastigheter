import { Suspense } from "react";
import type { Metadata } from "next";

import { Info } from "lucide-react";

import {
  getContactSettings,
} from "@/lib/admin/contact-settings";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  ContactSettingsForm,
} from "@/components/admin/settings/ContactSettingsForm";

export const metadata: Metadata = {
  title: "Kontaktuppgifter",
};

async function ContactSettingsContent() {
  const settings = await getContactSettings();

  return (
    <div>
      <AdminPageHeading
        eyebrow="Administration / Kontaktuppgifter"
        title="Kontaktuppgifter"
        description="Hantera företagets kontaktinformation, adress och sociala medier."
      />

      {!settings ? (
        <div className="flex items-start gap-3 rounded-card border border-amber-200 bg-amber-50 p-6 text-amber-800">
          <Info
            size={24}
            className="shrink-0"
          />

          <div>
            <p className="font-medium">
              Företagsinställningar saknas.
            </p>

            <p className="mt-2 text-sm">
              Kontakta systemadministratören
              för att initiera inställningarna.
            </p>
          </div>
        </div>
      ) : (
        <ContactSettingsForm
          settings={settings}
        />
      )}
    </div>
  );
}

export default function ContactSettingsPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <ContactSettingsContent />
    </Suspense>
  );
}

function SettingsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar kontaktuppgifter"
      className="animate-pulse space-y-8"
    >
      <div className="h-10 w-64 rounded bg-border" />

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="h-96 rounded-card border border-border bg-surface" />

        <div className="h-80 rounded-card border border-border bg-surface" />
      </div>
    </div>
  );
}