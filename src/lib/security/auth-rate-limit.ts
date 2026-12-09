import "server-only";

import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

import { headers } from "next/headers";

import { createHash } from "node:crypto";
import { isIP } from "node:net";

export type AuthRateLimitType =
  | "login"
  | "enrollment"
  | "recovery-codes"
  | "change-password"
  | "two-factor-begin"
  | "two-factor-confirm"
  | "revoke-sessions";

function isLocalDevelopment(): boolean {
  if (
    process.env.VERCEL ||
    process.env.AUTH_RATE_LIMIT_MODE !==
      "development"
  ) {
    return false;
  }

  try {
    const url = new URL(
      process.env.AUTH_URL || ""
    );

    return (
      url.hostname === "localhost" ||
      url.hostname === "127.0.0.1" ||
      url.hostname === "[::1]"
    );
  } catch {
    return false;
  }
}

function createLimiters() {
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return null;
  }

  const redis = Redis.fromEnv();

  function createLimiter(
    name: string,
    limit: number
  ) {
    return new Ratelimit({
      redis,

      limiter:
        Ratelimit.slidingWindow(
          limit,
          "10 m"
        ),

      analytics: false,

      timeout: 3000,

      prefix: `mms:auth:${name}`,
    });
  }

  return {
    login:
      createLimiter("login", 20),

    enrollment:
      createLimiter("enrollment", 10),

    "recovery-codes":
      createLimiter("recovery-codes", 5),

    "change-password":
      createLimiter("change-password", 5),

    "two-factor-begin":
      createLimiter("two-factor-begin", 5),

    "two-factor-confirm":
  createLimiter("two-factor-confirm", 10),

"revoke-sessions":
  createLimiter("revoke-sessions", 5),

global:
  createLimiter("global", 150),
  };
}

const limiters = createLimiters();

type HeaderReader = {
  get(name: string): string | null;
};

function getClientIdentifier(
  requestHeaders: HeaderReader
): string {
  if (process.env.VERCEL === "1") {
    const ip = requestHeaders
      .get("x-vercel-forwarded-for")
      ?.trim();

    if (ip && isIP(ip)) {
      return `ip:${ip}`;
    }
  }

  // Never trust arbitrary forwarded headers
  // outside a configured trusted platform.

  return "unknown-client";
}

function hashIdentifier(
  value: string
): string {
  return createHash("sha256")
    .update(value, "utf8")
    .digest("hex");
}

type AuthRateLimitOptions = {
  type: AuthRateLimitType;
  userId?: string;
  requestHeaders?: HeaderReader;
};

export async function checkAuthRateLimit({
  type,
  userId,
  requestHeaders,
}: AuthRateLimitOptions): Promise<boolean> {
  if (!limiters) {
    return isLocalDevelopment();
  }

  try {
    const resolvedHeaders =
      requestHeaders ??
      (await headers());

    const identifier =
      hashIdentifier(
        userId
          ? `user:${userId}`
          : getClientIdentifier(
              resolvedHeaders
            )
      );

    const individual =
      await limiters[type].limit(
        identifier
      );

    if (
      !individual.success ||
      individual.reason === "timeout"
    ) {
      return false;
    }

    const global =
      await limiters.global.limit("all");

    return (
      global.success &&
      global.reason !== "timeout"
    );
  } catch {
    console.error(
      "Authentication rate limit verification failed."
    );

    return false;
  }
}