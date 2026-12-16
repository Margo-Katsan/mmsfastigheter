import {
  Wrench,
  Mail,
  Phone,
  ClipboardList,
  Camera,
  Send,
} from "lucide-react";

import {
  getPublicSiteSettings,
} from "@/lib/public/site-settings";

const steps = [
  {
    title: "Beskriv problemet",
    description:
      "Ange var felet finns och när du upptäckte det.",
    icon: ClipboardList,
  },
  {
    title: "Bifoga bilder",
    description:
      "Lägg gärna till bilder som visar problemet.",
    icon: Camera,
  },
  {
    title: "Skicka din anmälan",
    description:
      "Kontrollera uppgifterna och skicka formuläret.",
    icon: Send,
  },
];

export async function FaultReportInformation() {
  const settings = await getPublicSiteSettings();

  const maintenanceEmail =
    settings?.maintenanceEmail?.trim() || null;

  const emergencyPhone =
    settings?.emergencyPhone?.trim() || null;

  const emergencyPhoneHref =
    settings?.emergencyPhoneHref?.trim() || null;

  const hasEmergencyPhone = Boolean(
    emergencyPhone && emergencyPhoneHref
  );

  return (
    <aside
      aria-label="Information om felanmälan"
      className="min-w-0 space-y-5"
    >

      {/* Urgent property issues */}
      {hasEmergencyPhone && (
        <div className="rounded-card border border-border bg-surface p-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Phone
                size={20}
                strokeWidth={1.5}
                className="text-primary"
                aria-hidden="true"
              />
            </div>

            <h2 className="font-display text-xl leading-tight text-foreground sm:text-2xl">
              Akuta fastighetsärenden
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            Vid akuta fel i fastigheten som inte
            kan vänta på vanlig handläggning,
            kontakta oss på följande nummer.
          </p>

          <a
            href={`tel:${emergencyPhoneHref}`}
            className="mt-4 flex items-center gap-3 rounded-button border border-primary/20 p-3.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/5"
          >
            <Phone
              size={18}
              strokeWidth={1.5}
              className="shrink-0"
              aria-hidden="true"
            />

            <span className="min-w-0 break-words">
              {emergencyPhone}
            </span>
          </a>
        </div>
      )}

      {/* Instructions */}
      <div className="rounded-card border border-border bg-surface p-6">
        <h2 className="font-display text-2xl leading-tight tracking-tight text-foreground">
          Så fungerar det
        </h2>

        <div className="mt-6 space-y-5">
          {steps.map(
            ({ title, description, icon: Icon }) => (
              <div
                key={title}
                className="flex items-start gap-3"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Icon
                    size={19}
                    strokeWidth={1.5}
                    className="text-primary"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {title}
                  </p>

                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {description}
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Alternative contact */}
      {maintenanceEmail && (
        <div className="rounded-card bg-primary p-6 text-white">
          <div className="flex items-center gap-3">
            <Wrench
              size={24}
              strokeWidth={1.5}
              className="shrink-0 text-accent"
              aria-hidden="true"
            />

            <h2 className="font-display text-2xl leading-tight text-white">
              Felanmälan via e-post
            </h2>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-white/80">
            Du kan även skicka din felanmälan
            direkt till oss via e-post.
          </p>

          <a
            href={`mailto:${maintenanceEmail}`}
            className="mt-5 flex items-center gap-3 rounded-button border border-white/30 p-3.5 text-sm transition-colors hover:bg-white/10"
          >
            <Mail
              size={18}
              strokeWidth={1.5}
              className="shrink-0 text-accent"
              aria-hidden="true"
            />

            <span className="min-w-0 break-all">
              {maintenanceEmail}
            </span>
          </a>
        </div>
      )}

    </aside>
  );
}