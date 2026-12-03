"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { adminNavigation } from "@/data/admin-navigation";
import { cn } from "@/lib/utils";

type AdminNavigationProps = {
  onNavigate?: () => void;
};

export function AdminNavigation({
  onNavigate,
}: AdminNavigationProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Administrationsmeny">
      <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
        Administration
      </p>

      <ul className="space-y-1">
        {adminNavigation.map((item) => {
          const Icon = item.icon;

          const isActive =
            item.href === "/admin"
              ? pathname === item.href
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          const className = cn(
            "flex min-h-11 items-center gap-3 rounded-button px-3 py-3 text-sm transition-colors",
            isActive
              ? "bg-white/12 font-medium text-white"
              : "text-white/70 hover:bg-white/5 hover:text-white"
          );

          return (
            <li key={item.href}>
              {item.enabled ? (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={
                    isActive ? "page" : undefined
                  }
                  className={className}
                >
                  <Icon
                    size={19}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />

                  {item.label}
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="flex min-h-11 items-center gap-3 rounded-button px-3 py-3 text-sm text-white/40"
                >
                  <Icon
                    size={19}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />

                  <span className="flex-1">
                    {item.label}
                  </span>

                  <span className="text-[9px] uppercase">
                    Snart
                  </span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}