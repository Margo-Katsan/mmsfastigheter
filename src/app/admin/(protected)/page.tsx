import { Suspense } from "react";
import { ShieldCheck, LogOut } from "lucide-react";

import { requireUser } from "@/lib/auth/session";
import { logout } from "@/actions/auth";

import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";

async function DashboardContent() {
  const user = await requireUser();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-xl rounded-card border border-border bg-surface p-10 text-center shadow-card">
        <Logo />

        <div className="mx-auto mt-8 flex size-20 items-center justify-center rounded-full bg-primary/10">
          <ShieldCheck
            size={40}
            className="text-primary"
          />
        </div>

        <h1 className="mt-6 font-display text-4xl text-foreground">
          Välkommen, {user.name || "Administratör"}!
        </h1>

        <p className="mt-4 text-muted">
          Du är nu inloggad i MMS Fastigheters
          administrationspanel.
        </p>

        <div className="mt-8 space-y-4 rounded-button bg-background p-5 text-left text-sm">
          <div>
            <p className="text-muted">E-postadress</p>

            <p className="mt-1 break-all font-medium">
              {user.email}
            </p>
          </div>

          <div>
            <p className="text-muted">Roll</p>

            <p className="mt-1 font-medium">
              {user.role}
            </p>
          </div>

          <div>
            <p className="text-muted">
              Tvåfaktorsautentisering
            </p>

            <p className="mt-1 font-medium text-primary">
              Aktiverad
            </p>
          </div>
        </div>

        <form action={logout}>
          <Button
            type="submit"
            variant="outline"
            size="lg"
            className="mt-8 w-full"
          >
            <LogOut size={18} />
            Logga ut
          </Button>
        </form>
      </div>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<p>Laddar...</p>}>
      <DashboardContent />
    </Suspense>
  );
}