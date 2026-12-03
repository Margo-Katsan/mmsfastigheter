import { Suspense } from "react";
import Link from "next/link";

import {
  ExternalLink,
  ShieldCheck,
  FileText,
  Archive,
} from "lucide-react";

import { getDashboardData } from "@/lib/admin/dashboard";

import { AdminPageHeading } from "@/components/admin/ui/AdminPageHeading";

import { DashboardStats } from "@/components/admin/dashboard/DashboardStats";
import { QuickActions } from "@/components/admin/dashboard/QuickActions";
import { RecentProperties } from "@/components/admin/dashboard/RecentProperties";

import { buttonStyles } from "@/components/ui/Button";

async function DashboardContent() {
  const {
    user,
    statistics,
    recentProperties,
  } = await getDashboardData();

  return (
    <div className="space-y-8">
      <AdminPageHeading
        eyebrow="MMS Fastigheter · Administration"
        title={`Välkommen, ${user.name || "Administratör"}!`}
        description="Här kan du hantera innehållet på din webbplats och få en överblick över fastigheter, projekt och medarbetare."
        action={
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({
              variant: "outline",
            })}
          >
            Visa webbplats

            <ExternalLink
              size={17}
              aria-hidden="true"
            />
          </Link>
        }
      />

      <DashboardStats statistics={statistics} />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <QuickActions />

        {/* Publication overview */}
        <section className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h2 className="font-display text-2xl text-foreground">
            Publiceringsstatus
          </h2>

          <p className="mt-2 text-sm text-muted">
            Översikt över dina objekt.
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-3 rounded-button bg-green-50 p-4 text-green-800">
              <ShieldCheck size={20} />

              <span className="flex-1 text-sm">
                Publicerade
              </span>

              <span className="font-semibold tabular-nums">
                {statistics.published}
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-button bg-amber-50 p-4 text-amber-800">
              <FileText size={20} />

              <span className="flex-1 text-sm">
                Utkast
              </span>

              <span className="font-semibold tabular-nums">
                {statistics.drafts}
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-button bg-background p-4 text-muted">
              <Archive size={20} />

              <span className="flex-1 text-sm">
                Arkiverade
              </span>

              <span className="font-semibold tabular-nums">
                {statistics.archived}
              </span>
            </div>
          </div>
        </section>
      </div>

      <RecentProperties
        properties={recentProperties}
      />

      {/* Account security */}
      <section className="flex flex-col gap-5 rounded-card border border-primary/15 bg-primary/5 p-6 sm:flex-row sm:items-center">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <ShieldCheck
            size={28}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </div>

        <div className="flex-1">
          <h2 className="font-sans text-sm font-semibold text-foreground">
            Ditt konto är skyddat med 2FA
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            Tvåfaktorsautentisering är aktiverad för
            ditt administratörskonto.
          </p>
        </div>

        <span className="self-start rounded-full bg-primary/10 px-4 py-2 text-xs font-medium text-primary sm:self-auto">
          Aktiverad
        </span>
      </section>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Laddar översikten"
      className="animate-pulse space-y-8"
    >
      <div className="space-y-4">
        <div className="h-3 w-44 rounded bg-border" />

        <div className="h-10 w-72 max-w-full rounded bg-border" />

        <div className="h-4 w-96 max-w-full rounded bg-border" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-40 rounded-card border border-border bg-surface"
          />
        ))}
      </div>

      <div className="h-64 rounded-card border border-border bg-surface" />

      <div className="h-80 rounded-card border border-border bg-surface" />
    </div>
  );
}