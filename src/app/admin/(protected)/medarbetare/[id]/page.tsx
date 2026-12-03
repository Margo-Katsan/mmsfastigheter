import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import {
  getAdminTeamMember,
} from "@/lib/admin/team";

import {
  AdminPageHeading,
} from "@/components/admin/ui/AdminPageHeading";

import {
  TeamForm,
} from "@/components/admin/team/TeamForm";
import { getMediaOptions } from "@/lib/admin/media";

export const metadata: Metadata = {
  title: "Redigera medarbetare",
};

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function EditTeamMemberContent({
  params,
}: Props) {
  const { id } = await params;

  const member = await getAdminTeamMember(id);
  const mediaAssets = await getMediaOptions();

  if (!member) {
    notFound();
  }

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
        title={`Redigera ${member.name}`}
        description="Uppdatera medarbetarens uppgifter och profilbild."
      />

      <TeamForm
        key={member.id}
        member={member}
        mediaAssets={mediaAssets}
      />
    </>
  );
}

export default function EditTeamMemberPage({
  params,
}: Props) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted">
          Laddar medarbetare...
        </p>
      }
    >
      <EditTeamMemberContent params={params} />
    </Suspense>
  );
}