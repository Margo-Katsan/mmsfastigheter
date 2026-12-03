"use client";

import Link from "next/link";

import {
  ExternalLink,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import { Logo } from "@/components/layout/Logo";
import { AdminNavigation } from "./AdminNavigation";

import { logout } from "@/actions/auth";

type AdminSidebarProps = {
  onNavigate?: () => void;
};

export function AdminSidebar({
  onNavigate,
}: AdminSidebarProps) {
  return (
    <aside className="flex h-full w-full flex-col overflow-y-auto bg-primary-dark text-white">
      {/* Logo */}
      <div className="border-b border-white/10 px-7 py-8">
        <Logo className="text-white" />

        <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-white/50">
          Administrationspanel
        </p>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-8">
        <AdminNavigation onNavigate={onNavigate} />
      </div>

      {/* Bottom navigation */}
      <div className="space-y-1 border-t border-white/10 px-4 py-5">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-button px-3 py-3 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white"
        >
          <ExternalLink size={19} aria-hidden="true" />
          Visa webbplats
        </Link>

        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-button px-3 py-3 text-left text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut size={19} aria-hidden="true" />
            Logga ut
          </button>
        </form>
      </div>

      {/* Security indicator */}
      <div className="border-t border-white/10 px-7 py-5">
        <div className="flex items-center gap-2 text-xs text-white/60">
          <ShieldCheck
            size={17}
            className="text-accent"
            aria-hidden="true"
          />

          Säker inloggning · 2FA
        </div>

        <p className="mt-3 text-[11px] text-white/45">
          MMS Fastigheter
        </p>
      </div>
    </aside>
  );
}