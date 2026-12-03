import {
  Link2,
  ShieldCheck,
} from "lucide-react";

import {
  getMediaUsage,
} from "@/lib/admin/media";

export async function MediaUsage({
  id,
}: {
  id: string;
}) {
  const usage = await getMediaUsage(id);

  if (!usage) {
    return null;
  }

  return (
    <div className="space-y-3 rounded-button border border-border bg-surface p-4">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Link2
          size={16}
          className="text-primary"
        />

        Användning
      </div>

      {usage.total > 0 ? (
        <>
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

          <p className="flex items-center gap-2 text-xs text-amber-700">
            <ShieldCheck size={15} />

            Bilden används och är skyddad.
          </p>
        </>
      ) : (
        <p className="text-xs text-muted">
          Inga registrerade kopplingar.
        </p>
      )}
    </div>
  );
}