import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const credentialsSchema = z.object({ email: z.email(), password: z.string().min(1) });
const adminRoles = ["OWNER", "ADMIN"] as const;

function credentialsProvider(id: "admin-credentials" | "customer-credentials", allowed: (role: string) => boolean) {
  return Credentials({
    id,
    name: id === "admin-credentials" ? "مدیران" : "مشتریان",
    credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
    async authorize(input) {
      const result = credentialsSchema.safeParse(input);
      if (!result.success) return null;
      const user = await prisma.user.findUnique({ where: { email: result.data.email.trim().toLowerCase() } });
      if (!user?.passwordHash || !allowed(user.role) || !(await bcrypt.compare(result.data.password, user.passwordHash))) return null;
      return { id: user.id, email: user.email, name: user.name, role: user.role };
    },
  });
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    credentialsProvider("admin-credentials", (role) => adminRoles.includes(role as (typeof adminRoles)[number])),
    credentialsProvider("customer-credentials", (role) => role === "CUSTOMER"),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role;
        token.sub = user.id;
      } else if (token.sub) {
        const currentUser = await prisma.user.findUnique({ where: { id: token.sub }, select: { role: true } });
        token.role = currentUser?.role ?? "CUSTOMER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = typeof token.role === "string" ? token.role : "CUSTOMER";
      }
      return session;
    },
  },
});
