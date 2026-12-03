"use client";

import { useRef } from "react";
import { X } from "lucide-react";

import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";

import type { AdminUser } from "@/types/admin";

type AdminShellProps = {
  user: AdminUser;
  children: React.ReactNode;
};

export function AdminShell({
  user,
  children,
}: AdminShellProps) {
  const menuRef = useRef<HTMLDialogElement>(null);

  function openMenu() {
    menuRef.current?.showModal();
  }

  function closeMenu() {
    menuRef.current?.close();
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <div className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <AdminSidebar />
      </div>

      {/* Mobile sidebar */}
      <dialog
        ref={menuRef}
        aria-label="Administrationsmeny"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] border-none bg-primary-dark p-0 text-white backdrop:bg-black/50"
      >
        <button
          type="button"
          onClick={closeMenu}
          aria-label="Stäng menyn"
          className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-button text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X size={23} aria-hidden="true" />
        </button>

        <AdminSidebar onNavigate={closeMenu} />
      </dialog>

      {/* Main application */}
      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <AdminHeader
          user={user}
          onMenuOpen={openMenu}
        />

        <main
          id="admin-content"
          className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"
        >
          <div className="mx-auto max-w-[1600px]">
            {children}
          </div>
        </main>

        <footer className="border-t border-border px-6 py-5 text-xs text-muted lg:px-8">
          MMS Fastigheter · Administration
        </footer>
      </div>
    </div>
  );
}