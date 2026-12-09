import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import {
  verifyCredentials,
} from "@/lib/auth/credentials";

import {
  loginSchema,
} from "@/lib/auth/login-validation";

import {
  completeLogin,
} from "@/lib/auth/complete-login";

import {
  checkAuthRateLimit,
} from "@/lib/security/auth-rate-limit";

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

        method: {
          label: "Verifieringsmetod",
          type: "text",
        },

        code: {
          label: "Verifieringskod",
          type: "text",
        },
      },

      async authorize(
        credentials,
        request
      ) {
        const allowed =
          await checkAuthRateLimit({
            type: "login",

            requestHeaders:
              request.headers,
          });

        if (!allowed) {
          return null;
        }

        const validation =
          loginSchema.safeParse(
            credentials
          );

        if (!validation.success) {
          return null;
        }

        const {
          email,
          password,
          method,
          code,
        } = validation.data;

        const user =
          await verifyCredentials(
            email,
            password
          );

        if (!user) {
          return null;
        }

        const verified =
          await completeLogin({
            user,
            method,
            code,
          });

        if (!verified) {
          return null;
        }

        return {
          id: user.id,

          name: user.name,

          email: user.email,

          role: user.role,

          sessionVersion:
            user.sessionVersion,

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

        token.sessionVersion =
          user.sessionVersion;

        token.twoFactorVerified =
          user.twoFactorVerified;
      }

      return token;
    },

    async session({ session, token }) {
      if (
        session.user &&
        typeof token.id === "string" &&
        (
          token.role === "ADMIN" ||
          token.role === "EDITOR"
        ) &&
        typeof token.sessionVersion === "number"
      ) {
        session.user.id = token.id;

        session.user.role = token.role;

        session.user.sessionVersion =
          token.sessionVersion;

        session.user.twoFactorVerified =
          token.twoFactorVerified === true;
      }

      return session;
    },
  },
});