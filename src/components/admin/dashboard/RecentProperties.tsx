import {
  Building2,
  HardHat,
  CircleCheck,
  FileText,
  Archive,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type { RecentProperty } from "@/types/admin";

type RecentPropertiesProps = {
  properties: RecentProperty[];
};

const statusConfig = {
  PUBLISHED: {
    label: "Publicerad",
    icon: CircleCheck,
    className: "bg-green-50 text-green-700",
  },
  DRAFT: {
    label: "Utkast",
    icon: FileText,
    className: "bg-amber-50 text-amber-800",
  },
  ARCHIVED: {
    label: "Arkiverad",
    icon: Archive,
    className: "bg-slate-100 text-slate-600",
  },
};

const dateFormatter = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "Europe/Stockholm",
});

export function RecentProperties({
  properties,
}: RecentPropertiesProps) {
  return (
    <section className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="border-b border-border p-6">
        <h2 className="font-display text-2xl text-foreground">
          Senast uppdaterade objekt
        </h2>

        <p className="mt-2 text-sm text-muted">
          De senaste ändringarna i fastigheter och projekt.
        </p>
      </div>

      {properties.length === 0 ? (
        <div className="flex flex-col items-center p-12 text-center">
          <Building2
            size={40}
            strokeWidth={1.3}
            className="text-muted"
          />

          <p className="mt-4 text-sm text-muted">
            Det finns inga objekt ännu.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-background">
              <tr className="text-xs text-muted">
                <th scope="col" className="px-6 py-4 font-medium">
                  Objekt
                </th>

                <th scope="col" className="px-4 py-4 font-medium">
                  Typ
                </th>

                <th scope="col" className="px-4 py-4 font-medium">
                  Status
                </th>

                <th scope="col" className="px-6 py-4 font-medium">
                  Uppdaterad
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {properties.map((property) => {
                const isProject =
                  property.kind === "PROJECT";

                const Icon = isProject
                  ? HardHat
                  : Building2;

                const status =
                  statusConfig[property.publicationStatus];

                const StatusIcon = status.icon;

                return (
                  <tr
                    key={property.id}
                    className="transition-colors hover:bg-background/70"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-button bg-primary/8 text-primary">
                          <Icon
                            size={21}
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        </div>

                        <div>
                          <p className="font-medium text-foreground">
                            {property.title}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {property.location}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-5 text-muted">
                      {isProject ? "Projekt" : "Fastighet"}
                    </td>

                    <td className="px-4 py-5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium",
                          status.className
                        )}
                      >
                        <StatusIcon
                          size={14}
                          aria-hidden="true"
                        />

                        {status.label}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-xs text-muted">
                      {dateFormatter.format(
                        property.updatedAt
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}