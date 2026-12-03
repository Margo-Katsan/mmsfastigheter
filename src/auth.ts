import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

import {
  verifyCredentials,
  registerFailedAttempt,
} from "@/lib/auth/credentials";

import { decryptSecret } from "@/lib/auth/encryption";
import { verifyTwoFactorToken } from "@/lib/auth/totp";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
  code: z.string().regex(/^\d{6}$/),
});

export const {
  handlers,
  auth,
  signIn,
  signOut,
} = NextAuth({
  secret: process.env.AUTH_SECRET,

  pages: {
    signIn: "/admin/login",
  },

  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },

  providers: [
    Credentials({
      credentials: {
        email: {
          label: "E-post",
          type: "email",
        },

        password: {
          label: "Lösenord",
          type: "password",
        },

        code: {
          label: "Verifieringskod",
          type: "text",
        },
      },

      async authorize(credentials) {
        const validation =
          loginSchema.safeParse(credentials);

        if (!validation.success) {
          return null;
        }

        const { email, password, code } =
          validation.data;

        const user = await verifyCredentials(
          email,
          password
        );

        if (!user) {
          return null;
        }

        if (
          !user.twoFactorEnabled ||
          !user.twoFactorSecret
        ) {
          return null;
        }

        const secret = decryptSecret(
          user.twoFactorSecret
        );

        const timeStep =
          await verifyTwoFactorToken(secret, code);

        if (timeStep === null) {
          await registerFailedAttempt(user.id);
          return null;
        }

        // Atomically prevent reuse of a TOTP code.
        const updated = await prisma.user.updateMany({
          where: {
            id: user.id,
            isActive: true,
            twoFactorEnabled: true,
            twoFactorSecret: user.twoFactorSecret,
            sessionVersion: user.sessionVersion,

            AND: [
              {
                OR: [
                  { lockedUntil: null },
                  { lockedUntil: { lte: new Date() } },
                ],
              },
              {
                OR: [
                  { twoFactorLastStep: null },
                  {
                    twoFactorLastStep: {
                      lt: timeStep,
                    },
                  },
                ],
              },
            ],
          },

          data: {
            twoFactorLastStep: timeStep,
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
          },
        });

        if (updated.count !== 1) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          sessionVersion: user.sessionVersion,
          twoFactorVerified: true,
        };
      },
    }),
  ],

  callbacks: {
  async jwt({ token, user }) {
    if (user) {
      token.id = user.id;
      token.role = user.role;
      token.sessionVersion = user.sessionVersion;
      token.twoFactorVerified = user.twoFactorVerified;
    }

    return token;
  },

  async session({ session, token }) {
    if (
      session.user &&
      typeof token.id === "string" &&
      (token.role === "ADMIN" || token.role === "EDITOR") &&
      typeof token.sessionVersion === "number"
    ) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.sessionVersion = token.sessionVersion;
      session.user.twoFactorVerified =
        token.twoFactorVerified === true;
    }

    return session;
  },
},
});