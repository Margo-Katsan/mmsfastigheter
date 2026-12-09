import {
  LayoutDashboard,
  Building2,
  HardHat,
  Users,
  ContactRound,
  Images,
  Settings,
  ShieldCheck,
} from "lucide-react";

export const adminNavigation = [
  {
    label: "Översikt",
    href: "/admin",
    icon: LayoutDashboard,
    enabled: true,
    adminOnly: true,
  },
  {
    label: "Fastigheter",
    href: "/admin/fastigheter",
    icon: Building2,
    enabled: true,
    adminOnly: true,
  },
  {
    label: "Projekt",
    href: "/admin/projekt",
    icon: HardHat,
    enabled: true,
    adminOnly: true,
  },
  {
    label: "Medarbetare",
    href: "/admin/medarbetare",
    icon: Users,
    enabled: true,
    adminOnly: true,
  },
  {
    label: "Kontaktuppgifter",
    href: "/admin/kontakt",
    icon: ContactRound,
    enabled: true,
    adminOnly: true,
  },
  {
    label: "Media",
    href: "/admin/media",
    icon: Images,
    enabled: true,
    adminOnly: false,
  },
  {
    label: "Inställningar",
    href: "/admin/installningar",
    icon: Settings,
    enabled: true,
    adminOnly: true,
  },
  {
    label: "Säkerhet",
    href: "/admin/sakerhet",
    icon: ShieldCheck,
    enabled: true,
    adminOnly: false,
  },
];