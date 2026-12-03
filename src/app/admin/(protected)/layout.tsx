import { Suspense } from "react";

import { requireUser } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/layout/AdminShell";

async function ProtectedContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <AdminShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
    >
      {children}
    </AdminShell>
  );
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
          <div
            role="status"
            className="flex items-center gap-3 text-sm text-muted"
          >
            <span className="size-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />

            Laddar administration...
          </div>
        </div>
      }
    >
      <ProtectedContent>
        {children}
      </ProtectedContent>
    </Suspense>
  );
}