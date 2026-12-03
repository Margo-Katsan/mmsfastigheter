import {
  Building2,
  HardHat,
  Users,
  CircleCheck,
} from "lucide-react";

import { AdminStatCard } from "@/components/admin/ui/AdminStatCard";

import type { DashboardStatistics } from "@/types/admin";

type DashboardStatsProps = {
  statistics: DashboardStatistics;
};

export function DashboardStats({
  statistics,
}: DashboardStatsProps) {
  return (
    <section aria-label="Statistik">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Fastigheter"
          value={statistics.properties}
          description="Totalt antal fastigheter"
          icon={Building2}
        />

        <AdminStatCard
          label="Projekt"
          value={statistics.projects}
          description="Totalt antal utvecklingsprojekt"
          icon={HardHat}
        />

        <AdminStatCard
          label="Medarbetare"
          value={statistics.teamMembers}
          description="Aktiva medarbetare"
          icon={Users}
        />

        <AdminStatCard
          label="Publicerade objekt"
          value={statistics.published}
          description="Objekt med publicerad status"
          icon={CircleCheck}
        />
      </div>
    </section>
  );
}