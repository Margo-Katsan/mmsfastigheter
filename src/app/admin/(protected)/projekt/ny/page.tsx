import { Suspense } from "react";
import {
  getMediaOptions,
} from "@/lib/admin/media";
import type { Metadata } from "next";
import Link from "next/link";

import { ArrowLeft } from "lucide-react";

import { requireUser } from "@/lib/auth/session";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  ProjectForm,
} from "@/components/admin/projects/ProjectForm";

export const metadata: Metadata = {
  title: "Nytt projekt",
};

async function NewProjectContent() {
  await requireUser();
  const mediaAssets = await getMediaOptions();

  return (
    <>
      <Link
        href="/admin/projekt"
        className="mb-6 inline-flex items-center gap-2 text-sm text-primary hover:underline"
      >
        <ArrowLeft size={17} />
        Tillbaka till projekt
      </Link>

      <AdminPageHeading
        eyebrow="Administration / Projekt"
        title="Nytt projekt"
        description="Lägg till ett nytt utvecklingsprojekt."
      />

      <ProjectForm mediaAssets={mediaAssets}/>
    </>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted">
          Laddar formulär...
        </p>
      }
    >
      <NewProjectContent />
    </Suspense>
  );
}