import { Container } from "@/components/ui/Container";

export function ContactCTASkeleton() {
  return (
    <section
      aria-hidden="true"
      className="bg-background pb-16 motion-safe:animate-pulse lg:pb-24"
    >
      <Container>
        <div className="relative isolate overflow-hidden rounded-card bg-primary px-6 py-12 sm:px-10 lg:px-16 lg:py-16">

          <div className="pointer-events-none absolute -top-48 -right-32 size-[500px] rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -top-32 -right-16 size-[500px] rounded-full border border-white/10" />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto] lg:gap-16">

            <div className="max-w-2xl space-y-5">
              <div className="h-4 w-48 max-w-full rounded bg-white/15" />

              <div className="h-12 w-full rounded bg-white/15" />

              <div className="h-12 w-4/5 rounded bg-white/15" />

              <div className="space-y-3">
                <div className="h-5 w-full rounded bg-white/10" />

                <div className="h-5 w-4/5 rounded bg-white/10" />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 lg:flex-col">
              <div className="h-12 w-40 rounded-button bg-white/20" />

              <div className="h-12 w-40 rounded-button border border-white/20 bg-white/5" />
            </div>

          </div>
        </div>
      </Container>
    </section>
  );
}