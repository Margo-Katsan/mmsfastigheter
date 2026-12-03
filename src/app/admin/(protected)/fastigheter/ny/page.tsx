import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import { ArrowLeft } from "lucide-react";

import { requireUser } from "@/lib/auth/session";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  getMediaOptions,
} from "@/lib/admin/media";
import {
  PropertyForm,
} from "@/components/admin/properties/PropertyForm";

export const metadata: Metadata = {
  title: "Ny fastighet",
};

async function NewPropertyContent() {
  await requireUser();
  const mediaAssets = await getMediaOptions();

  return (
    <>
      <Link
        href="/admin/fastigheter"
        className="mb-6 inline-flex items-center gap-2 text-sm text-primary hover:underline"
      >
        <ArrowLeft size={17} />
        Tillbaka till fastigheter
      </Link>

      <AdminPageHeading
        eyebrow="Administration / Fastigheter"
        title="Ny fastighet"
        description="Lägg till en ny fastighet i fastighetsregistret."
      />

      <PropertyForm
  mediaAssets={mediaAssets}
/>
    </>
  );
}

export default function NewPropertyPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted">
          Laddar formulär...
        </p>
      }
    >
      <NewPropertyContent />
    </Suspense>
  );
}