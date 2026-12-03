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
  },
  {
    label: "Fastigheter",
    href: "/admin/fastigheter",
    icon: Building2,
    enabled: false,
  },
  {
    label: "Projekt",
    href: "/admin/projekt",
    icon: HardHat,
    enabled: false,
  },
  {
    label: "Medarbetare",
    href: "/admin/medarbetare",
    icon: Users,
    enabled: false,
  },
  {
    label: "Kontaktuppgifter",
    href: "/admin/kontakt",
    icon: ContactRound,
    enabled: false,
  },
  {
    label: "Media",
    href: "/admin/media",
    icon: Images,
    enabled: false,
  },
  {
    label: "Inställningar",
    href: "/admin/installningar",
    icon: Settings,
    enabled: false,
  },
  {
    label: "Säkerhet",
    href: "/admin/sakerhet",
    icon: ShieldCheck,
    enabled: false,
  },
];