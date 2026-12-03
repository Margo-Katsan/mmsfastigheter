import "server-only";

import type {
  Prisma,
} from "@/generated/prisma/client";

export async function lockMedia(
  tx: Prisma.TransactionClient
) {
  await tx.$queryRaw`
    SELECT 1
    FROM pg_advisory_xact_lock(1984, 80000)
  `;
}