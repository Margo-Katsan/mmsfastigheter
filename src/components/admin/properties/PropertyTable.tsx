import Link from "next/link";

import {
  Building2,
  Pencil,
  MapPin,
  Star,
} from "lucide-react";

import { PropertyImage } from "@/components/ui/PropertyImage";

import {
  PropertyPublicationBadge,
} from "./PropertyPublicationBadge";

import {
  DeletePropertyButton,
} from "./DeletePropertyButton";

import {
  propertyStatusOptions,
} from "@/data/admin-property-options";

import type {
  AdminProperty,
} from "@/types/admin-property";

type Props = {
  properties: AdminProperty[];
  canDelete: boolean;
};

export function PropertyTable({
  properties,
  canDelete,
}: Props) {
  if (properties.length === 0) {
    return (
      <div className="rounded-card border border-border bg-surface p-12 text-center">
        <Building2
          size={44}
          strokeWidth={1.3}
          className="mx-auto text-muted"
        />

        <h2 className="mt-5 font-display text-2xl">
          Inga fastigheter hittades
        </h2>

        <p className="mt-3 text-sm text-muted">
          Prova att ändra dina sökfilter
          eller skapa en ny fastighet.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="border-b border-border bg-background text-xs text-muted">
            <tr>
              {[
                "Fastighet",
                "Yta",
                "Status",
                "Publicering",
                "Åtgärder",
              ].map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="px-5 py-4 font-medium"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {properties.map((property) => {
              const status =
                propertyStatusOptions.find(
                  (option) =>
                    option.value === property.status
                )?.label;

              return (
                <tr
                  key={property.id}
                  className="hover:bg-background/50"
                >
                  <td className="px-5 py-5">
                    <div className="flex items-center gap-4">
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-button bg-background">
                        {property.image ? (
                          <PropertyImage
                            src={property.image}
                            alt={property.title}
                            sizes="80px"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-primary/50">
                            <Building2 size={26} />
                          </div>
                        )}
                      </div>

                      <div>
                        <Link
                          href={`/admin/fastigheter/${property.id}`}
                          className="font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {property.title}
                        </Link>

                        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                          <MapPin size={13} />

                          {property.location}
                        </p>

                        {property.featured && (
                          <p className="mt-2 flex items-center gap-1 text-[11px] text-accent-dark">
                            <Star
                              size={12}
                              fill="currentColor"
                            />

                            Visas på startsidan
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 text-muted">
                    {property.area
                      ? `${property.area.toLocaleString("sv-SE")} m²`
                      : "—"}
                  </td>

                  <td className="px-5 py-5">
                    <span className="text-xs font-medium text-primary">
                      {status || property.status}
                    </span>
                  </td>

                  <td className="px-5 py-5">
                    <PropertyPublicationBadge
                      status={property.publicationStatus}
                    />
                  </td>

                  <td className="px-5 py-5">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/fastigheter/${property.id}`}
                        aria-label={`Redigera ${property.title}`}
                        className="flex size-10 items-center justify-center rounded-button border border-border text-primary hover:bg-primary/5"
                      >
                        <Pencil size={17} />
                      </Link>

                      {canDelete && (
                        <DeletePropertyButton
                          id={property.id}
                          title={`${property.title} – ${property.location}`}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}