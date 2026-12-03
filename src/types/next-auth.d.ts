import type { DefaultSession } from "next-auth";

import type { UserRole } from "@/generated/prisma/enums";

declare module "next-auth" {
  interface User {
    role: UserRole;
    sessionVersion: number;
    twoFactorVerified: boolean;
  }

  interface Session {
    user: {
      id: string;
      role: UserRole;
      sessionVersion: number;
      twoFactorVerified: boolean;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: UserRole;
    sessionVersion?: number;
    twoFactorVerified?: boolean;
  }
}