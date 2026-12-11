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
      className="bg-background pt-6 pb-10 motion-safe:animate-pulse sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-16"
    >
      <Container>

        {/* Breadcrumbs */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="size-4 shrink-0 rounded bg-border" />

          <div className="h-4 w-16 rounded bg-border" />

          <div className="h-4 w-20 rounded bg-border" />

          <div className="h-4 w-40 max-w-full rounded bg-border" />
        </div>

        {/* Main project section */}
        <div className="mt-6 grid items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 xl:gap-16">

          {/* Project illustration */}
          <div className="min-w-0">
            <div className="aspect-[4/3] overflow-hidden rounded-card border border-border bg-border" />

            <div className="mt-3 h-4 w-72 max-w-full rounded bg-border" />
          </div>

          {/* Project information */}
          <div className="min-w-0">

            {/* Project status */}
            <div className="mb-5 h-8 w-36 rounded-full border border-primary/20 bg-primary/5" />

            {/* Project title */}
            <div className="h-9 w-3/4 rounded bg-border sm:h-12 xl:h-14" />

            {/* Location */}
            <div className="mt-4 flex items-center gap-2">
              <div className="size-5 shrink-0 rounded bg-border" />

              <div className="h-5 w-32 max-w-full rounded bg-border" />
            </div>

            {/* Key facts */}
            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-border py-6 sm:gap-6">

              <div className="min-w-0">
                <div className="mb-3 size-6 rounded bg-accent/20" />

                <div className="h-4 w-40 max-w-full rounded bg-border" />

                <div className="mt-2 h-8 w-20 max-w-full rounded bg-border" />
              </div>

              <div className="min-w-0 border-l border-border pl-4 sm:pl-6">
                <div className="mb-3 size-6 rounded bg-accent/20" />

                <div className="h-4 w-16 max-w-full rounded bg-border" />

                <div className="mt-2 h-8 w-28 max-w-full rounded bg-border" />
              </div>

            </div>

            {/* Project contact */}
            <div className="mt-6">
              <div className="mb-4 h-4 w-48 max-w-full rounded bg-border" />

              <div className="flex items-center gap-4">
                <div className="size-20 shrink-0 rounded-full bg-border" />

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="h-5 w-36 max-w-full rounded bg-border" />

                  <div className="h-4 w-28 max-w-full rounded bg-border" />

                  <div className="h-4 w-32 max-w-full rounded bg-border" />
                </div>

                <div className="size-11 shrink-0 rounded-full border border-border" />
              </div>
            </div>

            {/* Contact actions */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="h-12 w-full rounded-button bg-primary/15" />

              <div className="h-12 w-full rounded-button border border-border bg-surface" />
            </div>

          </div>
        </div>

        {/* Project description */}
        <div className="mt-10 grid items-start gap-8 border-t border-border pt-8 sm:mt-12 sm:pt-10 lg:mt-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12 xl:gap-16">

          {/* About the project */}
          <div className="min-w-0">
            <div className="h-9 w-48 max-w-full rounded bg-border sm:h-11" />

            <div className="mt-5 space-y-3">
              <div className="h-5 w-full rounded bg-border" />

              <div className="h-5 w-full rounded bg-border" />

              <div className="h-5 w-4/5 rounded bg-border" />

              <div className="h-5 w-3/5 rounded bg-border" />
            </div>

            <div className="mt-4 h-5 w-3/4 rounded bg-border" />

            <div className="mt-8 h-5 w-48 max-w-full rounded bg-border" />
          </div>

          {/* Detailed information */}
          <div className="min-w-0">
            <div className="h-8 w-56 max-w-full rounded bg-border sm:h-9" />

            <div className="mt-5 divide-y divide-border border-y border-border">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-4 py-3.5"
                >
                  <div className="h-5 w-32 max-w-full rounded bg-border" />

                  <div className="ml-auto h-5 w-32 max-w-full rounded bg-border" />
                </div>
              ))}
            </div>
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