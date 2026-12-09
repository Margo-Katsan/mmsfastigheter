import { Suspense } from "react";

import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { Container } from "@/components/ui/Container";

import { ProjectDetails } from "@/components/projects/ProjectDetails";
import { RelatedProjects } from "@/components/projects/RelatedProjects";

import {
  ObjectStructuredData,
} from "@/components/seo/ObjectStructuredData";

import {
  getWebsiteProject,
} from "@/lib/public/website";

import {
  getObjectMetadata,
} from "@/lib/public/object-seo";

type ProjectPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;

  const project =
    await getWebsiteProject(slug);

  if (!project) {
    notFound();
  }

  return getObjectMetadata(
    project,
    "project"
  );
}

async function ProjectPageContent({
  params,
}: ProjectPageProps) {
  const { slug } = await params;

  const project =
    await getWebsiteProject(slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <ObjectStructuredData
        property={project}
        kind="project"
      />

      <ProjectDetails
        project={project}
      />

      <RelatedProjects
        projectId={project.id}
      />
    </>
  );
}

function ProjectDetailsSkeleton() {
  return (
    <section
      aria-hidden="true"
      className="motion-safe:animate-pulse bg-background py-10 sm:py-14 lg:py-20"
    >
      <Container>
        <div className="mb-8 h-4 w-48 rounded bg-border" />

        <div className="space-y-4">
          <div className="h-4 w-32 rounded bg-border" />

          <div className="h-12 w-full max-w-2xl rounded bg-border" />

          <div className="h-5 w-48 rounded bg-border" />
        </div>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">

          <div className="min-w-0 space-y-8">
            <div className="aspect-[4/3] overflow-hidden rounded-card border border-border bg-border" />

            <div className="space-y-4">
              <div className="h-8 w-48 rounded bg-border" />

              <div className="h-4 w-full rounded bg-border" />

              <div className="h-4 w-full rounded bg-border" />

              <div className="h-4 w-4/5 rounded bg-border" />

              <div className="h-4 w-3/5 rounded bg-border" />
            </div>
          </div>

          <div className="space-y-5 rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
            <div className="h-7 w-40 rounded bg-border" />

            {Array.from({ length: 4 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4 border-b border-border pb-4"
                >
                  <div className="h-4 w-24 rounded bg-border" />

                  <div className="h-4 w-20 rounded bg-border" />
                </div>
              )
            )}

            <div className="h-12 w-full rounded-button bg-border" />
          </div>

        </div>
      </Container>
    </section>
  );
}

export default function ProjectPage({
  params,
}: ProjectPageProps) {
  return (
    <main className="flex-1">
      <Suspense fallback={<ProjectDetailsSkeleton />}>
        <ProjectPageContent
          params={params}
        />
      </Suspense>
    </main>
  );
}