import {
  Link2,
  ShieldCheck,
  CircleCheck,
  Clock,
} from "lucide-react";

import {
  getMediaUsage,
} from "@/lib/admin/media";

import {
  DeleteMediaButton,
} from "./DeleteMediaButton";

type Props = {
  id: string;
  filename: string;
  canDelete: boolean;
};

export async function MediaUsage({
  id,
  filename,
  canDelete,
}: Props) {
  const usage = await getMediaUsage(id);

  if (!usage) {
    return null;
  }

  const inUse = usage.total > 0;

  return (
    <div className="space-y-4 rounded-button border border-border bg-surface p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Link2
          size={16}
          className="text-primary"
        />

        Användning
      </div>

      <div className="space-y-2 text-xs text-muted">
        <div className="flex justify-between">
          <span>Fastighetsbilder</span>
          <span>{usage.properties}</span>
        </div>

        <div className="flex justify-between">
          <span>Projektbilder</span>
          <span>{usage.projects}</span>
        </div>

        <div className="flex justify-between">
          <span>Medarbetare</span>
          <span>{usage.teamMembers}</span>
        </div>
      </div>

      {usage.deletionPending ? (
        <p className="flex items-center gap-2 text-xs text-amber-700">
          <Clock
            size={16}
            className="shrink-0"
          />

          Väntar på borttagning.
        </p>
      ) : inUse ? (
        <p className="flex items-center gap-2 text-xs text-amber-700">
          <ShieldCheck
            size={16}
            className="shrink-0"
          />

          Bilden används och är skyddad.
        </p>
      ) : (
        <p className="flex items-center gap-2 text-xs text-green-700">
          <CircleCheck
            size={16}
            className="shrink-0"
          />

          Bilden används inte.
        </p>
      )}

      {canDelete && (
        <div className="border-t border-border pt-3">
          <DeleteMediaButton
            id={id}
            filename={filename}
            inUse={inUse}
            deletionPending={
              usage.deletionPending
            }
          />
        </div>
      )}
    </div>
  );
}