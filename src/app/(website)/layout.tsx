import { Suspense } from "react";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";

function FooterSkeleton() {
  return (
    <footer
      aria-hidden="true"
      className="bg-primary-dark text-white motion-safe:animate-pulse"
    >
      <Container>
        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.75fr_1fr_1.15fr] lg:gap-10 lg:py-16">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="min-w-0 space-y-4"
            >
              <div className="h-6 w-36 max-w-full rounded bg-white/15" />

              <div className="h-0.5 w-8 bg-accent" />

              <div className="mt-6 space-y-4">
                {Array.from({ length: 5 }).map(
                  (_, lineIndex) => (
                    <div
                      key={lineIndex}
                      className="h-4 w-full rounded bg-white/10"
                    />
                  )
                )}
              </div>

              <div className="h-4 w-2/3 rounded bg-white/10" />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-5 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="h-4 w-64 max-w-full rounded bg-white/10" />

          <div className="h-4 w-32 rounded bg-white/10" />
        </div>
      </Container>
    </footer>
  );
}

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />

      {children}

      <Suspense fallback={<FooterSkeleton />}>
        <Footer />
      </Suspense>
    </>
  );
}