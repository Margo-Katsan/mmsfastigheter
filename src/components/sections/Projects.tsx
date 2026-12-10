import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  getWebsiteProjects,
} from "@/lib/public/website";

import { Container } from "@/components/ui/Container";
import { ProjectCard } from "@/components/ui/ProjectCard";

export async function Projects() {
  const projects = await getWebsiteProjects();

  if (projects.length === 0) {
    return null;
  }

  return (
    <section
      id="projekt"
      aria-labelledby="projects-heading"
      className="border-y border-border bg-surface py-10 sm:py-12 lg:py-16"
    >
      <Container>

        {/* Section heading */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="projects-heading"
            className="min-w-0 font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl"
          >
            Våra utvecklingsprojekt
          </h2>

          <Link
            href="/projekt"
            className="group inline-flex shrink-0 items-center gap-2 self-start text-sm font-semibold text-primary transition-colors hover:text-accent-dark hover:underline lg:self-auto"
          >
            Se alla projekt

            <ArrowRight
              size={18}
              strokeWidth={1.5}
              aria-hidden="true"
              className="shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Development projects */}
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
            />
          ))}
        </div>

      </Container>
    </section>
  );
}