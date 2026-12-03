import Link from "next/link";

import {
  Building2,
  HardHat,
  UserRoundPlus,
  ContactRound,
  ArrowUpRight,
} from "lucide-react";

import { adminNavigation } from "@/data/admin-navigation";

const actions = [
  {
    title: "Lägg till fastighet",
    description: "Skapa ett nytt fastighetsobjekt",
    href: "/admin/fastigheter/ny",
    section: "/admin/fastigheter",
    icon: Building2,
  },
  {
    title: "Lägg till projekt",
    description: "Skapa ett nytt utvecklingsprojekt",
    href: "/admin/projekt/ny",
    section: "/admin/projekt",
    icon: HardHat,
  },
  {
    title: "Lägg till medarbetare",
    description: "Hantera företagets medarbetare",
    href: "/admin/medarbetare/ny",
    section: "/admin/medarbetare",
    icon: UserRoundPlus,
  },
  {
    title: "Kontaktuppgifter",
    description: "Uppdatera telefon och e-post",
    href: "/admin/kontakt",
    section: "/admin/kontakt",
    icon: ContactRound,
  },
];

export function QuickActions() {
  return (
    <section>
      <h2 className="mb-5 font-display text-2xl text-foreground">
        Snabbåtgärder
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;

          const enabled = adminNavigation.some(
            (item) =>
              item.href === action.section &&
              item.enabled
          );

          const content = (
            <>
              <div className="flex size-12 shrink-0 items-center justify-center rounded-button bg-primary/8 text-primary">
                <Icon size={22} strokeWidth={1.6} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">
                  {action.title}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {action.description}
                </p>

                {!enabled && (
                  <p className="mt-2 text-[10px] uppercase tracking-wider text-muted">
                    Kommer snart
                  </p>
                )}
              </div>

              <ArrowUpRight
                size={18}
                className="shrink-0 text-primary"
              />
            </>
          );

          const className =
            "flex items-center gap-4 rounded-card border border-border bg-surface p-5 transition-colors";

          return enabled ? (
            <Link
              key={action.href}
              href={action.href}
              className={`${className} hover:border-primary/40`}
            >
              {content}
            </Link>
          ) : (
            <div
              key={action.href}
              aria-disabled="true"
              className={`${className} opacity-60`}
            >
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}