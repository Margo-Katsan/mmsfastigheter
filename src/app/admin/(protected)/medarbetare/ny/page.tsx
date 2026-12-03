import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import {
  getMediaOptions,
} from "@/lib/admin/media";

import { ArrowLeft } from "lucide-react";

import { requireUser } from "@/lib/auth/session";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  TeamForm,
} from "@/components/admin/team/TeamForm";

export const metadata: Metadata = {
  title: "Ny medarbetare",
};

async function NewTeamMemberContent() {
  await requireUser();

  const mediaAssets = await getMediaOptions();

  return (
    <>
      <Link
        href="/admin/medarbetare"
        className="mb-6 inline-flex items-center gap-2 text-sm text-primary hover:underline"
      >
        <ArrowLeft size={17} />
        Tillbaka till medarbetare
      </Link>

      <AdminPageHeading
        eyebrow="Administration / Medarbetare"
        title="Ny medarbetare"
        description="Lägg till en ny medarbetare och fyll i kontaktuppgifterna."
      />

      <TeamForm mediaAssets={mediaAssets}/>
    </>
  );
}

export default function NewTeamMemberPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted">
          Laddar formulär...
        </p>
      }
    >
      <NewTeamMemberContent />
    </Suspense>
  );
}