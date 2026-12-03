import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function requireUser() {
  // Wait for an incoming request before authentication.
  await connection();

  const session = await auth();

  if (
    !session?.user?.id ||
    !session.user.twoFactorVerified
  ) {
    redirect("/admin/login");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },

    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      twoFactorEnabled: true,
      sessionVersion: true,
    },
  });

  if (
    !user ||
    !user.isActive ||
    !user.twoFactorEnabled ||
    user.sessionVersion !== session.user.sessionVersion
  ) {
    redirect("/admin/login");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireUser();

  if (user.role !== "ADMIN") {
    throw new Error("Access denied.");
  }

  return user;
}