import type { LucideIcon } from "lucide-react";

type AdminStatCardProps = {
  label: string;
  value: number;
  description?: string;
  icon: LucideIcon;
};

export function AdminStatCard({
  label,
  value,
  description,
  icon: Icon,
}: AdminStatCardProps) {
  return (
    <div className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">
          {label}
        </p>

        <div className="flex size-11 shrink-0 items-center justify-center rounded-button bg-primary/8 text-primary">
          <Icon
            size={22}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </div>
      </div>

      <p className="mt-5 font-display text-4xl tabular-nums text-foreground">
        {value.toLocaleString("sv-SE")}
      </p>

      {description && (
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {description}
        </p>
      )}
    </div>
  );
}