import { Suspense } from "react";

import { requireUser } from "@/lib/auth/session";

async function ProtectedContent({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();

  return <>{children}</>;
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-sm text-muted">
            Laddar administration...
          </p>
        </div>
      }
    >
      <ProtectedContent>
        {children}
      </ProtectedContent>
    </Suspense>
  );
}