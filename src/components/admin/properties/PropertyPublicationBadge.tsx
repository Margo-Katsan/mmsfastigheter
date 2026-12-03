import {
  CircleCheck,
  FileText,
  Archive,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type {
  PublicationStatus,
} from "@/generated/prisma/enums";

const config = {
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

export function PropertyPublicationBadge({
  status,
}: {
  status: PublicationStatus;
}) {
  const item = config[status];
  const Icon = item.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium",
        item.className
      )}
    >
      <Icon size={14} aria-hidden="true" />

      {item.label}
    </span>
  );
}