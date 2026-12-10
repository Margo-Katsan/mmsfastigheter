import { Container } from "@/components/ui/Container";

export function ContactCTASkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-background pb-10 motion-safe:animate-pulse sm:pb-12 lg:pb-16"
    >
      <Container>
        <div className="rounded-card bg-primary px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">

          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">

            {/* Content skeleton */}
            <div className="min-w-0 max-w-2xl">

              {/* Accent line */}
              <div className="mb-5 h-px w-10 bg-accent" />

              {/* Heading */}
              <div className="space-y-2">
                <div className="h-8 w-full rounded bg-white/15 sm:h-10 lg:h-12" />

                <div className="h-8 w-3/4 rounded bg-white/15 sm:h-10 lg:h-12" />
              </div>

              {/* Description */}
              <div className="mt-4 max-w-xl space-y-2">
                <div className="h-5 w-full rounded bg-white/10" />

                <div className="h-5 w-4/5 rounded bg-white/10" />
              </div>

            </div>

            {/* Contact actions skeleton */}
            <div className="flex flex-wrap gap-3 lg:min-w-48 lg:flex-col">
              <div className="h-12 w-44 rounded-button bg-white/20 lg:w-full" />

              <div className="h-12 w-44 rounded-button border border-white/30 bg-white/5 lg:w-full" />
            </div>

          </div>
        </div>
      </Container>
    </section>
  );
}