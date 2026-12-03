"use client";

import { usePathname } from "next/navigation";

import {
  Menu,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import { adminNavigation } from "@/data/admin-navigation";
import type { AdminUser } from "@/types/admin";

type AdminHeaderProps = {
  user: AdminUser;
  onMenuOpen: () => void;
};

export function AdminHeader({
  user,
  onMenuOpen,
}: AdminHeaderProps) {
  const pathname = usePathname();

  const currentPage = adminNavigation.find(
    (item) =>
      item.href === "/admin"
        ? pathname === item.href
        : pathname === item.href ||
          pathname.startsWith(`${item.href}/`)
  );

  const displayName = user.name || user.email;

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const roleLabel =
    user.role === "ADMIN"
      ? "Administratör"
      : "Redaktör";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          onClick={onMenuOpen}
          aria-label="Öppna administrationsmenyn"
          aria-haspopup="dialog"
          className="flex size-11 shrink-0 items-center justify-center rounded-button border border-border text-primary lg:hidden"
        >
          <Menu size={23} aria-hidden="true" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-muted sm:inline">
            Administration
          </span>

          <ChevronRight
            size={15}
            className="hidden text-muted sm:block"
            aria-hidden="true"
          />

          <span className="truncate font-medium text-foreground">
            {currentPage?.label || "Översikt"}
          </span>
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 text-xs text-primary xl:flex">
          <ShieldCheck size={17} aria-hidden="true" />
          2FA aktiv
        </div>

        <div className="hidden h-8 w-px bg-border xl:block" />

        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {initials}
          </div>

          <div className="hidden min-w-0 sm:block">
            <p className="max-w-40 truncate text-sm font-semibold text-foreground">
              {displayName}
            </p>

            <p className="mt-1 text-xs text-muted">
              {roleLabel}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}