import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import {
  getAdminProject,
} from "@/lib/admin/projects";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  ProjectForm,
} from "@/components/admin/projects/ProjectForm";
import { getMediaOptions } from "@/lib/admin/media";

export const metadata: Metadata = {
  title: "Redigera projekt",
};

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function EditProjectContent({
  params,
}: Props) {
  const { id } = await params;

  const project = await getAdminProject(id);
  const mediaAssets = await getMediaOptions();

  if (!project) {
    notFound();
  }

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
        title={`Redigera ${project.title}`}
        description={`Uppdatera informationen om projektet i ${project.location}.`}
      />

      <ProjectForm
        key={project.id}
        project={project}
        mediaAssets={mediaAssets}
      />
    </>
  );
}

export default function EditProjectPage({
  params,
}: Props) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted">
          Laddar projekt...
        </p>
      }
    >
      <EditProjectContent params={params} />
    </Suspense>
  );
}