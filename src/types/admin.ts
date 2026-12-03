import type {
  UserRole,
  PropertyKind,
  PublicationStatus,
} from "@/generated/prisma/enums";

export type AdminUser = {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
};

export type DashboardStatistics = {
  properties: number;
  projects: number;
  teamMembers: number;
  published: number;
  drafts: number;
  archived: number;
};

export type RecentProperty = {
  id: string;
  slug: string;
  title: string;
  location: string;
  kind: PropertyKind;
  publicationStatus: PublicationStatus;
  updatedAt: Date;
};